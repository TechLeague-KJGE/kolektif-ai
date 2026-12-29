from datetime import date
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

Text = Annotated[str, Field(min_length=1, max_length=100)]
Qty = Annotated[
    Decimal,
    BeforeValidator(lambda v: v.replace(",", ".") if isinstance(v, str) else v),
    Field(ge=0, max_digits=18, decimal_places=3),
]
Rp = Annotated[int, Field(ge=0, le=10**15)]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Business(Model):
    name: Text
    city: Text
    business_type: Text


class Profile(Model):
    name: Text | None = None
    city: Text | None = None
    business_type: Text | None = None
    nickname: Text | None = None


class Ingredient(Model):
    name: Text
    unit: Literal["kg", "L", "butir"]
    daily_use: Qty
    initial_qty: Qty = Decimal(0)
    commodity_key: Text | None = None
    category: Text = "Lainnya"


class Change(Model):
    version: int = Field(ge=1)
    current_qty: Qty
    daily_use: Qty
    minimum_qty: Qty | None = None


class Opening(Change):
    ingredient_id: UUID


class Inventory(Model):
    items: list[Opening] = Field(min_length=1)


class Part(Model):
    ingredient_id: UUID | None = None
    key: Text | None = None
    qty_per_portion: Qty = Field(gt=0)
    unit: Literal["g", "ml", "butir"]


class Recipe(Model):
    name: str = Field(min_length=1)
    portions: int = Field(gt=0, le=100000)
    template_id: UUID | None = None
    items: list[Part] = Field(min_length=1)


class Edit(Recipe):
    version: int = Field(gt=0)


class Budget(Model):
    weekly_limit_rp: Rp | None
    week_start: int = Field(ge=1, le=7)
    reminder_pct: int | None = Field(None, ge=1, le=100)


class Preview(Model):
    start_date: date
    days: int = Field(3, ge=1, le=365)


class Save(Model):
    preview_token: str = Field(max_length=256)


class Line(Model):
    plan_item_id: UUID
    qty: Qty = Field(gt=0)
    unit_price_rp: Rp


class Receipt(Model):
    version: int = Field(gt=0)
    items: list[Line] = Field(min_length=1)


class Context(Model):
    ingredient_id: UUID | None = None
    plan_id: UUID | None = None


class Message(Model):
    message: str = Field(min_length=1, max_length=4000)
    context: Context | None = None


class Read(Model):
    read: Literal[True]
