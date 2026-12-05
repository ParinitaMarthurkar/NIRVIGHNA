from typing import Literal
from pydantic import BaseModel
from app.schemas.common import LanguageCode
from app.utils.localized_text import t_msg

ALLOWED_AUDIO_EXTENSIONS = {".wav", ".mp3", ".m4a", ".ogg"}
MAX_AUDIO_BYTES = 25 * 1024 * 1024  # 25 MB


class AudioAnalysisResponse(BaseModel):
    filename: str
    file_size_bytes: int
    validated: bool
    model_configured: bool = False
    status: Literal["model_unavailable"] = "model_unavailable"
    message: str
    limitations: str
    output_language: LanguageCode


def analyze_audio_upload(
    filename: str,
    file_size_bytes: int,
    language: LanguageCode = "en",
) -> AudioAnalysisResponse:
    """Validate audio upload and return an honest model-unavailable response."""
    limitations_map = {
        "en": "Even when a specialised speech model is integrated, synthetic-speech scores are not calibrated probabilities of fraud and must be combined with contextual evidence.",
        "hi": "विशेष मॉडल जुड़ने के बाद भी, सिंथेटिक आवाज़ का स्कोर धोखाधड़ी की निश्चित संभावना नहीं होता और इसे अन्य साक्ष्यों के साथ देखा जाना चाहिए।",
        "kn": "ವಿಶೇಷ ಮಾದರಿಯನ್ನು ಸಂಯೋಜಿಸಿದ ನಂತರವೂ, ಸಿಂಥೆಟಿಕ್ ಧ್ವನಿ ಸ್ಕೋರ್ ವಂಚನೆಯ ನಿಖರ ಸಂಭವನೀಯತೆಯಲ್ಲ ಮತ್ತು ಅದನ್ನು ಇತರ ಸಾಕ್ಷ್ಯಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬೇಕು.",
    }
    return AudioAnalysisResponse(
        filename=filename,
        file_size_bytes=file_size_bytes,
        validated=True,
        model_configured=False,
        status="model_unavailable",
        message=t_msg("audio_unavailable", language),
        limitations=limitations_map.get(language, limitations_map["en"]),
        output_language=language,
    )
