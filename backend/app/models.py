from enum import Enum
from pydantic import BaseModel


class GameState(str, Enum):
    WAITING = "waiting"
    DISCUSSION = "discussion"
    VOTING = "voting"
    LAST_CHANCE = "last_chance"
    FINISHED = "finished"


class GameResult(str, Enum):
    CITIZENS_WIN = "citizens_win"
    WOLF_WIN = "wolf_win"


class Player(BaseModel):
    player_id: str
    name: str
    is_host: bool = False
    is_wolf: bool = False
    word: str = ""
    is_eliminated: bool = False
    vote_target: str | None = None


# --- Request / Response schemas ---

class CreateRoomRequest(BaseModel):
    player_name: str


class CreateRoomResponse(BaseModel):
    room_code: str
    player_id: str


class JoinRoomRequest(BaseModel):
    player_name: str


class JoinRoomResponse(BaseModel):
    player_id: str
    player_count: int
