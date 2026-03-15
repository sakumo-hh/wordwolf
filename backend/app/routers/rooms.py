from fastapi import APIRouter, HTTPException

from ..game import generate_player_id, room_store
from ..models import CreateRoomRequest, CreateRoomResponse, JoinRoomRequest, JoinRoomResponse

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.post("", response_model=CreateRoomResponse)
def create_room(body: CreateRoomRequest):
    player_id = generate_player_id()
    room = room_store.create(host_id=player_id)
    room.add_player(player_id, body.player_name, is_host=True)
    return CreateRoomResponse(room_code=room.code, player_id=player_id)


@router.post("/{room_code}/join", response_model=JoinRoomResponse)
def join_room(room_code: str, body: JoinRoomRequest):
    room = room_store.get(room_code)
    if room is None:
        raise HTTPException(status_code=404, detail="ルームが見つかりません")
    if room.is_full():
        raise HTTPException(status_code=400, detail="ルームが満員です")
    if room.state != "waiting":
        raise HTTPException(status_code=400, detail="ゲームはすでに開始しています")

    player_id = generate_player_id()
    room.add_player(player_id, body.player_name)
    return JoinRoomResponse(player_id=player_id, player_count=len(room.players))
