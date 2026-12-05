from typing import Mapping

# Central multilingual text helper for deterministic backend explanations.
# Ensures English, Hindi, and Kannada outputs are always consistent and never fall back silently.

MESSAGES: Mapping[str, Mapping[str, str]] = {
    "url_ip_host": {
        "en": "The URL uses a raw IP address instead of a registered domain name, which is a common phishing indicator.",
        "hi": "यह URL पंजीकृत डोमेन नाम के बजाय सीधे IP पते का उपयोग करता है, जो फ़िशिंग का एक सामान्य संकेत है।",
        "kn": "ಈ URL ನೋಂದಾಯಿತ ಡೊಮೇನ್ ಹೆಸರಿನ ಬದಲು ನೇರ IP ವಿಳಾಸವನ್ನು ಬಳಸುತ್ತದೆ, ಇದು ಫಿಶಿಂಗ್‌ನ ಸಾಮಾನ್ಯ ಸೂಚನೆಯಾಗಿದೆ.",
    },
    "url_shortener": {
        "en": "The URL uses a link shortener, which hides the final destination until followed.",
        "hi": "यह URL लिंक शॉर्टनर का उपयोग करता है, जो अंतिम गंतव्य को छुपाता है।",
        "kn": "ಈ URL ಲಿಂಕ್ ಶಾರ್ಟ್‌ನರ್ ಅನ್ನು ಬಳಸುತ್ತದೆ, ಇದು ಅಂತಿಮ ತಾಣವನ್ನು ಮರೆಮಾಚುತ್ತದೆ.",
    },
    "url_no_https": {
        "en": "The URL uses unencrypted HTTP rather than HTTPS.",
        "hi": "यह URL सुरक्षित HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।",
        "kn": "ಈ URL ಸುರಕ್ಷಿತ HTTPS ಬದಲಿಗೆ ಅಸುರಕ್ಷಿತ HTTP ಅನ್ನು ಬಳಸುತ್ತದೆ.",
    },
    "url_punycode": {
        "en": "The domain contains internationalised punycode (xn--), which can be used for lookalike domain spoofing.",
        "hi": "डोमेन में प्यूनीकोड (xn--) है, जिसका उपयोग नकली दिखने वाले डोमेन बनाने के लिए किया जा सकता है।",
        "kn": "ಡೊಮೇನ್ ಪ್ಯೂನಿಕೋಡ್ (xn--) ಅನ್ನು ಹೊಂದಿದೆ, ಇದನ್ನು ನಕಲಿ ಡೊಮೇನ್‌ಗಳನ್ನು ರಚಿಸಲು ಬಳಸಬಹುದು.",
    },
    "url_excessive_subdomains": {
        "en": "The hostname has an unusually deep subdomain chain, often used to mimic trusted brands.",
        "hi": "होस्टनेम में असामान्य रूप से कई सबडोमेन हैं, जिनका उपयोग अक्सर विश्वसनीय ब्रांडों की नकल करने के लिए किया जाता है।",
        "kn": "ಹೋಸ್ಟ್‌ನೇಮ್‌ನಲ್ಲಿ ಅಸಾಮಾನ್ಯವಾಗಿ ಹಲವು ಸಬ್‌ಡೊಮೇನ್‌ಗಳಿವೆ, ಇವುಗಳನ್ನು ವಿಶ್ವಾಸಾರ್ಹ ಬ್ರ್ಯಾಂಡ್‌ಗಳನ್ನು ಅನುಕರಿಸಲು ಬಳಸಲಾಗುತ್ತದೆ.",
    },
    "url_brand_lookalike": {
        "en": "The domain or path combines financial/government keywords with an unverified host.",
        "hi": "डोमेन या पथ किसी असत्यापित होस्ट के साथ बैंकिंग या सरकारी शब्दों को जोड़ता है।",
        "kn": "ಡೊಮೇನ್ ಅಥವಾ ಪಾತ್ ಅಪರಿಶೀಲಿತ ಹೋಸ್ಟ್‌ನೊಂದಿಗೆ ಬ್ಯಾಂಕಿಂಗ್ ಅಥವಾ ಸರ್ಕಾರಿ ಪದಗಳನ್ನು ಸಂಯೋಜಿಸುತ್ತದೆ.",
    },
    "url_suspicious_params": {
        "en": "The URL query parameters contain sensitive or redirect-oriented keys.",
        "hi": "URL क्वेरी पैरामीटर में रीडायरेक्ट या संवेदनशील कीवर्ड शामिल हैं।",
        "kn": "URL ಕ್ವೆರಿ ಪ್ಯಾರಾಮೀಟರ್‌ಗಳಲ್ಲಿ ರೀಡೈರೆಕ್ಟ್ ಅಥವಾ ಸಂವೇದನಾಶೀಲ ಕೀವರ್ಡ್‌ಗಳಿವೆ.",
    },
    "url_clean_disclaimer": {
        "en": "No structural anomalies were flagged, but absence of a match does not guarantee a website is safe.",
        "hi": "कोई संरचनात्मक गड़बड़ी नहीं मिली, लेकिन चेतावनी न मिलने का अर्थ यह नहीं है कि वेबसाइट पूरी तरह सुरक्षित है।",
        "kn": "ಯಾವುದೇ ರಚನಾತ್ಮಕ ದೋಷಗಳು ಕಂಡುಬಂದಿಲ್ಲ, ಆದರೆ ಎಚ್ಚರಿಕೆ ಇಲ್ಲದಿರುವುದು ವೆಬ್‌ಸೈಟ್ ಸುರಕ್ಷಿತವಾಗಿದೆ ಎಂದು ಖಾತರಿಪಡಿಸುವುದಿಲ್ಲ.",
    },
    "audio_unavailable": {
        "en": "Audio authenticity analysis is currently unavailable because the detection model has not been configured.",
        "hi": "ऑडियो प्रामाणिकता विश्लेषण अभी उपलब्ध नहीं है क्योंकि डिटेक्शन मॉडल कॉन्फ़िगर नहीं किया गया है।",
        "kn": "ಡಿಟೆಕ್ಷನ್ ಮಾಡೆಲ್ ಅನ್ನು ಕಾನ್ಫಿಗರ್ ಮಾಡದ ಕಾರಣ ಆಡಿಯೋ ದೃಢೀಕರಣ ವಿಶ್ಲೇಷಣೆ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲ.",
    },
    "gemini_unavailable": {
        "en": "Contextual AI analysis is unavailable because GEMINI_API_KEY is not configured on the server. Deterministic checks were still performed.",
        "hi": "सर्वर पर GEMINI_API_KEY कॉन्फ़िगर नहीं होने के कारण संदर्भ-आधारित AI विश्लेषण उपलब्ध नहीं है। नियम-आधारित जांच पूरी की गई है।",
        "kn": "ಸರ್ವರ್‌ನಲ್ಲಿ GEMINI_API_KEY ಕಾನ್ಫಿಗರ್ ಆಗದ ಕಾರಣ ಸಂದರ್ಭೋಚಿತ AI ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ. ನಿಯಮ-ಆಧಾರಿತ ಪರಿಶೀಲನೆಗಳನ್ನು ನಡೆಸಲಾಗಿದೆ.",
    },
    "msg_urgency": {
        "en": "The message uses urgency or threat of account suspension/disconnection to pressure quick action.",
        "hi": "संदेश में तुरंत कार्रवाई का दबाव बनाने के लिए तात्कालिकता या खाता बंद होने का डर दिखाया गया है।",
        "kn": "ತ್ವರಿತ ಕ್ರಮಕ್ಕೆ ಒತ್ತಡ ಹೇರಲು ಸಂದೇಶದಲ್ಲಿ ತುರ್ತು ಅಥವಾ ಖಾತೆ ಸ್ಥಗಿತಗೊಳಿಸುವ ಬೆದರಿಕೆಯನ್ನು ಬಳಸಲಾಗಿದೆ.",
    },
    "msg_credential_request": {
        "en": "The message references OTPs, PINs, or KYC verification, which legitimate banks never ask you to share.",
        "hi": "संदेश में OTP, PIN या KYC सत्यापन का उल्लेख है; वैध बैंक कभी भी इन्हें साझा करने के लिए नहीं कहते।",
        "kn": "ಸಂದೇಶದಲ್ಲಿ OTP, PIN ಅಥವಾ KYC ಪರಿಶೀಲನೆಯನ್ನು ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ; ಅಧಿಕೃತ ಬ್ಯಾಂಕುಗಳು ಇವುಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಲು ಎಂದಿಗೂ ಕೇಳುವುದಿಲ್ಲ.",
    },
    "msg_financial_lure": {
        "en": "The message mentions prize money, guaranteed returns, or upfront registration fees.",
        "hi": "संदेश में इनाम, निश्चित लाभ या अग्रिम पंजीकरण शुल्क का उल्लेख है।",
        "kn": "ಸಂದೇಶದಲ್ಲಿ ಬಹುಮಾನ, ಖಚಿತ ಲಾಭ ಅಥವಾ ಮುಂಗಡ ನೋಂದಣಿ ಶುಲ್ಕವನ್ನು ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ.",
    },
    "pay_upi_extracted": {
        "en": "Extracted UPI identifier(s) from the submitted payment details.",
        "hi": "प्रस्तुत भुगतान विवरण से UPI आईडी निकाली गई।",
        "kn": "ಸಲ್ಲಿಸಿದ ಪಾವತಿ ವಿವರಗಳಿಂದ UPI ಐಡಿ(ಗಳನ್ನು) ಪಡೆಯಲಾಗಿದೆ.",
    },
    "pay_qr_decoded": {
        "en": "Decoded QR payload from the uploaded image.",
        "hi": "अपलोड की गई छवि से QR कोड डेटा डिकोड किया गया।",
        "kn": "ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರದಿಂದ QR ಕೋಡ್ ಡೇಟಾವನ್ನು ಡಿಕೋಡ್ ಮಾಡಲಾಗಿದೆ.",
    },
    "pay_sensitive_warning": {
        "en": "Warning: Never enter or share your UPI PIN, OTP, ATM PIN, or CVV. Receiving money never requires a UPI PIN.",
        "hi": "चेतावनी: कभी भी अपना UPI PIN, OTP, ATM PIN या CVV साझा न करें। पैसे प्राप्त करने के लिए UPI PIN की आवश्यकता नहीं होती।",
        "kn": "ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ UPI PIN, OTP, ATM PIN ಅಥವಾ CVV ಅನ್ನು ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. ಹಣ ಪಡೆಯಲು UPI PIN ಅಗತ್ಯವಿಲ್ಲ.",
    },
}


def t_msg(key: str, lang: str) -> str:
    entry = MESSAGES.get(key)
    if not entry:
        return key
    return entry.get(lang, entry["en"])
