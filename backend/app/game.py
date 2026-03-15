import asyncio
import random
import string
from collections import Counter

from .models import GameResult, GameState, Player
from .words import get_random_word_pair

ROOM_CAPACITY = 4
DISCUSSION_SECONDS = 180


def generate_room_code() -> str:
    return "".join(random.choices(string.ascii_uppercase + string.digits, k=6))


def generate_player_id() -> str:
    return "".join(random.choices(string.ascii_lowercase + string.digits, k=12))


class Room:
    def __init__(self, host_id: str):
        self.code: str = generate_room_code()
        self.host_id: str = host_id
        self.players: dict[str, Player] = {}
        self.state: GameState = GameState.WAITING
        self.result: GameResult | None = None
        self.citizen_word: str = ""
        self.wolf_word: str = ""
        self._discussion_task: asyncio.Task | None = None
        self._confirmed_players: set[str] = set()

    # ------------------------------------------------------------------
    # Player management
    # ------------------------------------------------------------------

    def add_player(self, player_id: str, name: str, is_host: bool = False) -> Player:
        player = Player(player_id=player_id, name=name, is_host=is_host)
        self.players[player_id] = player
        return player

    def is_full(self) -> bool:
        return len(self.players) >= ROOM_CAPACITY

    def player_list(self) -> list[dict]:
        return [
            {"player_id": p.player_id, "name": p.name, "is_host": p.is_host}
            for p in self.players.values()
        ]

    # ------------------------------------------------------------------
    # Game flow
    # ------------------------------------------------------------------

    def start_game(self) -> None:
        self.citizen_word, self.wolf_word = get_random_word_pair()
        wolf = random.choice(list(self.players.values()))
        for player in self.players.values():
            player.is_wolf = player.player_id == wolf.player_id
            player.word = self.wolf_word if player.is_wolf else self.citizen_word
        self._confirmed_players.clear()
        self.state = GameState.WAITING  # 全員確認するまで WAITING のまま

    def confirm_word(self, player_id: str) -> bool:
        """ワード確認を記録し、全員揃ったら True を返す"""
        self._confirmed_players.add(player_id)
        return len(self._confirmed_players) >= len(self.players)

    def start_discussion(self) -> None:
        self.state = GameState.DISCUSSION

    def end_discussion(self) -> None:
        if self._discussion_task:
            self._discussion_task.cancel()
            self._discussion_task = None
        self.state = GameState.VOTING

    def cast_vote(self, voter_id: str, target_id: str) -> None:
        self.players[voter_id].vote_target = target_id

    def all_voted(self) -> bool:
        return all(p.vote_target is not None for p in self.players.values())

    def tally_votes(self) -> tuple[str | None, bool]:
        """
        投票を集計する。
        Returns:
            (eliminated_player_id | None, is_wolf_eliminated)
            - eliminated が None の場合は同票 → ウルフ勝利
        """
        votes = Counter(p.vote_target for p in self.players.values())
        max_votes = max(votes.values())
        top = [pid for pid, cnt in votes.items() if cnt == max_votes]

        if len(top) > 1:
            # 同票 → ウルフ勝利
            return None, False

        eliminated_id = top[0]
        self.players[eliminated_id].is_eliminated = True
        is_wolf = self.players[eliminated_id].is_wolf
        return eliminated_id, is_wolf

    def apply_vote_result(self, eliminated_id: str | None, is_wolf_eliminated: bool) -> None:
        if eliminated_id is None:
            self.result = GameResult.WOLF_WIN
            self.state = GameState.FINISHED
        elif is_wolf_eliminated:
            self.state = GameState.LAST_CHANCE
        else:
            self.result = GameResult.WOLF_WIN
            self.state = GameState.FINISHED

    def resolve_last_chance(self, guessed_word: str) -> GameResult:
        if guessed_word.strip() == self.citizen_word:
            self.result = GameResult.WOLF_WIN
        else:
            self.result = GameResult.CITIZENS_WIN
        self.state = GameState.FINISHED
        return self.result

    def summary(self) -> dict:
        wolf = next(p for p in self.players.values() if p.is_wolf)
        return {
            "result": self.result,
            "citizen_word": self.citizen_word,
            "wolf_word": self.wolf_word,
            "wolf_name": wolf.name,
        }


class RoomStore:
    def __init__(self):
        self._rooms: dict[str, Room] = {}

    def create(self, host_id: str) -> Room:
        room = Room(host_id=host_id)
        # コード衝突を避ける
        while room.code in self._rooms:
            room.code = generate_room_code()
        self._rooms[room.code] = room
        return room

    def get(self, room_code: str) -> Room | None:
        return self._rooms.get(room_code.upper())

    def delete(self, room_code: str) -> None:
        self._rooms.pop(room_code, None)


room_store = RoomStore()
