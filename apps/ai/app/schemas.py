from pydantic import BaseModel, Field


class BusinessContext(BaseModel):
    company_name: str = Field(..., examples=["Auric Books"])
    voucher_type: str = Field(..., examples=["sales-invoice"])
    state_code: str = Field(..., min_length=2, max_length=2, examples=["27"])
    is_interstate: bool = False


class SuggestionResponse(BaseModel):
    narration: str
    duplicate_warning: str | None = None
    validation_hint: str | None = None

