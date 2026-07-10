from fastapi import FastAPI

from .schemas import BusinessContext, SuggestionResponse

app = FastAPI(
    title="Accounting Software AI Service",
    version="0.1.0",
    description="Light-assist service boundary for search, defaults, and validation hints.",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "ai"}


@app.post("/assist/defaults", response_model=SuggestionResponse)
def suggest_defaults(payload: BusinessContext) -> SuggestionResponse:
    taxation_hint = "Use IGST." if payload.is_interstate else "Use CGST and SGST."
    return SuggestionResponse(
        narration=f"{payload.voucher_type.replace('-', ' ').title()} for {payload.company_name}",
        duplicate_warning="Check for a similar voucher in the same counterparty and amount range.",
        validation_hint=f"{taxation_hint} Confirm GST treatment for state code {payload.state_code}.",
    )
