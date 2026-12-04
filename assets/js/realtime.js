(function () {
    "use strict";

    let currentVersion = 0;
    let isChecking = false;
    let idleTimer = null;
    let isIdle = false;

    const CHECK_URL = "/api/check_version.php";
    const STATUS_ID = "#realtimeStatus";

    // Waktu idle sebelum pengecekan (15 detik)
    const IDLE_TIME = 15000;

    function formatDate(date) {
        const pad = n => String(n).padStart(2, "0");

        return (
            pad(date.getDate()) + "-" +
            pad(date.getMonth() + 1) + "-" +
            date.getFullYear() + " " +
            pad(date.getHours()) + ":" +
            pad(date.getMinutes()) + ":" +
            pad(date.getSeconds())
        );
    }

    function updateStatus(version, updated = false) {
        let html =
            "<i class='fa-light fa-cloud-check text-success'></i> " +
            "Realtime Data | " +
            "Versi : <b>" + version + "</b> | " +
            "Last Check : " +
            formatDate(new Date());

        if (updated) {
            html +=
                " | <span class='text-primary'>" +
                "<i class='fa-light fa-arrows-rotate'></i> " +
                "Data Diperbarui" +
                "</span>";
        }

        $(STATUS_ID).html(html);
    }

    function updateOffline() {
        $(STATUS_ID).html(
            "<span class='text-danger'>" +
            "<i class='fa-light fa-cloud-xmark'></i> " +
            "Realtime Offline" +
            "</span>"
        );
    }

    function reloadContentData() {
        if (typeof reloadTable === "function") {
            reloadTable();
        }
    }

    // ==========================================
    // CEK VERSI DATABASE
    // ==========================================

    function checkVersion() {

        if (isChecking || !isIdle) {
            return;
        }

        isChecking = true;

        $.ajax({
            url: CHECK_URL,
            type: "GET",
            dataType: "json",
            cache: false,

            success: function (r) {

                if (
                    !r ||
                    r.success !== true ||
                    typeof r.version === "undefined"
                ) {
                    updateOffline();
                    return;
                }

                const version = parseInt(r.version, 10);

                updateStatus(version, false);

                // Pertama kali koneksi
                if (currentVersion === 0) {
                    currentVersion = version;
                    return;
                }

                // Ada perubahan database
                if (currentVersion !== version) {

                    currentVersion = version;

                    updateStatus(version, true);

                    setTimeout(function () {
                        reloadContentData();
                    }, 300);
                }
            },

            error: function () {
                updateOffline();
            },

            complete: function () {
                isChecking = false;
            }
        });
    }

    // ==========================================
    // DETEKSI AKTIVITAS PENGGUNA
    // ==========================================

    function resetIdleTimer() {

        isIdle = false;

        clearTimeout(idleTimer);

        idleTimer = setTimeout(function () {

            isIdle = true;

            checkVersion();

        }, IDLE_TIME);
    }

    // Aktivitas mouse, keyboard, dan interaksi
    $(document).on(
        "mousemove mousedown keydown scroll touchstart click",
        resetIdleTimer
    );

    // ==========================================
    // MULAI
    // ==========================================

    $(document).ready(function () {

        resetIdleTimer();

    });

})();
