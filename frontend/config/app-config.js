(function (global) {
    "use strict";

    var override = null;
    try {
        override = global.localStorage.getItem("devrecruit_api_base");
    } catch (_) {
        override = null;
    }

    var apiBase = override || "https://devrecruit-ai-backend.onrender.com";

    global.DEVRECRUIT_CONFIG = {
        API_BASE_URL: apiBase.replace(/\/+$/, ""),
    };
})(window);
