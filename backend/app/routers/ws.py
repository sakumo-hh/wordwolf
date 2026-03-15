import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from ..game import DISCUSSION_SECONDS, room_store
from ..models import GameState

router = APIRouter(tags=["websocket"])

# room_code → {player_id → WebSocket}
connections: dict[str, dict[str, WebSocket]] = {}


async def broadcast(room_code: str, message: dict) -> None:
    for ws in list(connections.get(room_code, {}).values()):
        await ws.send_json(message)


async def send_personal(room_code: str, player_id: str, message: dict) -> None:
    ws = connections.get(room_code, {}).get(player_id)
    if ws:
        await ws.send_json(message)


async def run_discussion_timer(room_code: str) -> None:
    """3分後に自動で投票フェーズへ移行する"""
    await asyncio.sleep(DISCUSSION_SECONDS)
    room = room_store.get(room_code)
    if room and room.state == GameState.DISCUSSION:
        room.end_discussion()
        await broadcast(room_code, {"type": "voting_started"})


@router.websocket("/ws/{room_code}/{player_id}")
async def websocket_endpoint(websocket: WebSocket, room_code: str, player_id: str):
    room = room_store.get(room_code)
    if room is None or player_id not in room.players:
        await websocket.close(code=4004)
        return

    await websocket.accept()

    # 接続を登録
    connections.setdefault(room_code, {})[player_id] = websocket

    # 入室通知をブロードキャスト
    await broadcast(room_code, {
        "type": "player_joined",
        "players": room.player_list(),
    })

    try:
        while True:
            data = await websocket.receive_json()
            event = data.get("type")

            # ゲーム開始（ホストのみ）
            if event == "start_game":
                if player_id != room.host_id:
                    continue
                if room.state != GameState.WAITING:
                    continue
                if len(room.players) < 4:
                    await send_personal(room_code, player_id, {
                        "type": "error",
                        "message": "4人揃ってからゲームを開始してください",
                    })
                    continue

                room.start_game()

                # 各プレイヤーに個別でワードを送る（ディスカッションは全員確認後に開始）
                for pid, player in room.players.items():
                    await send_personal(room_code, pid, {
                        "type": "game_started",
                        "your_word": player.word,
                        "is_wolf": player.is_wolf,
                    })

            # ワード確認
            elif event == "word_confirmed":
                if player_id not in room.players:
                    continue
                all_confirmed = room.confirm_word(player_id)
                await broadcast(room_code, {
                    "type": "word_confirm_updated",
                    "confirmed_count": len(room._confirmed_players),
                    "total": len(room.players),
                })
                if all_confirmed:
                    room.start_discussion()
                    await broadcast(room_code, {
                        "type": "discussion_started",
                        "duration_seconds": DISCUSSION_SECONDS,
                    })
                    task = asyncio.create_task(run_discussion_timer(room_code))
                    room._discussion_task = task

            # ディスカッション終了（ホストのみ）
            elif event == "end_discussion":
                if player_id != room.host_id:
                    continue
                if room.state != GameState.DISCUSSION:
                    continue

                room.end_discussion()
                await broadcast(room_code, {"type": "voting_started"})

            # 投票
            elif event == "vote":
                if room.state != GameState.VOTING:
                    continue
                target_id = data.get("target_player_id")
                if target_id not in room.players:
                    continue
                if target_id == player_id:
                    continue

                room.cast_vote(player_id, target_id)
                await broadcast(room_code, {
                    "type": "vote_cast",
                    "voter_id": player_id,
                })

                if room.all_voted():
                    eliminated_id, is_wolf_eliminated = room.tally_votes()
                    room.apply_vote_result(eliminated_id, is_wolf_eliminated)

                    if eliminated_id is None:
                        # 同票 → ウルフ勝利
                        await broadcast(room_code, {
                            "type": "game_over",
                            **room.summary(),
                            "reason": "tie_vote",
                        })
                    elif is_wolf_eliminated:
                        # ウルフが追放 → ラストチャンス
                        eliminated_name = room.players[eliminated_id].name
                        await broadcast(room_code, {
                            "type": "last_chance",
                            "eliminated_player_id": eliminated_id,
                            "eliminated_name": eliminated_name,
                        })
                    else:
                        # 市民が追放 → ウルフ勝利
                        eliminated_name = room.players[eliminated_id].name
                        await broadcast(room_code, {
                            "type": "game_over",
                            **room.summary(),
                            "eliminated_name": eliminated_name,
                        })

            # ウルフのラストチャンス回答
            elif event == "wolf_guess":
                if room.state != GameState.LAST_CHANCE:
                    continue
                # ウルフ本人のみ
                if not room.players[player_id].is_wolf:
                    continue

                guessed_word = data.get("word", "")
                result = room.resolve_last_chance(guessed_word)
                await broadcast(room_code, {
                    "type": "game_over",
                    **room.summary(),
                    "wolf_guess": guessed_word,
                })

    except WebSocketDisconnect:
        connections.get(room_code, {}).pop(player_id, None)
        await broadcast(room_code, {
            "type": "player_left",
            "player_id": player_id,
            "players": room.player_list(),
        })
