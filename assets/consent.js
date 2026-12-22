(function () {
    const preferenceKey = 'funanddrive.analyticsConsent.v1';
    const containerId = 'GTM-WVHP89Q9';
    const banner = document.getElementById('cookieConsentBanner');
    const errorMessage = document.getElementById('cookieConsentError');
    const choiceButtons = banner ? banner.querySelectorAll('[data-consent-choice]') : [];
    const settingsButtons = document.querySelectorAll('[data-cookie-settings]');
    let tagManagerLoaded = false;
    let tagManagerLoading = false;

    if (!banner) return;

    function readPreference() {
        try {
            window.localStorage.removeItem('privacyNoticeSeen');
            return window.localStorage.getItem(preferenceKey);
        } catch (error) {
            console.warn('Unable to read the analytics preference from local storage.', error);
            return null;
        }
    }

    function savePreference(value) {
        try {
            window.localStorage.setItem(preferenceKey, value);
            return true;
        } catch (error) {
            console.warn('Unable to save the analytics preference to local storage.', error);
            try {
                window.localStorage.removeItem(preferenceKey);
            } catch (removeError) {
                console.warn('Unable to clear the analytics preference from local storage.', removeError);
            }
            return false;
        }
    }

    function ensureGtagQueue() {
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () {
            window.dataLayer.push(arguments);
        };
    }

    function setDefaultAnalyticsConsent() {
        ensureGtagQueue();
        window.gtag('consent', 'default', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
    }

    function updateAnalyticsConsent(value) {
        ensureGtagQueue();
        window.gtag('consent', 'update', {
            analytics_storage: value,
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
    }

    function showBanner(focusTitle) {
        banner.hidden = false;
        settingsButtons.forEach(function (button) {
            button.setAttribute('aria-expanded', 'true');
        });
        if (focusTitle) document.getElementById('cookieConsentTitle').focus();
    }

    function hideBanner() {
        banner.hidden = true;
        errorMessage.hidden = true;
        settingsButtons.forEach(function (button) {
            button.setAttribute('aria-expanded', 'false');
        });
    }

    function clearAnalyticsCookies() {
        const names = document.cookie.split(';').map(function (cookie) {
            return cookie.trim().split('=')[0];
        }).filter(function (name) {
            return name === '_ga' || name === '_gid' || name === '_gat' || name.startsWith('_ga_');
        });
        const domains = Array.from(new Set([window.location.hostname, window.location.hostname.replace(/^www\./, '')]));

        names.forEach(function (name) {
            document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
            domains.forEach(function (domain) {
                document.cookie = name + '=; Max-Age=0; path=/; domain=' + domain + '; SameSite=Lax';
            });
        });
    }

    function loadTagManager() {
        if (tagManagerLoaded || tagManagerLoading) return;

        tagManagerLoading = true;
        setDefaultAnalyticsConsent();
        updateAnalyticsConsent('granted');
        window.dataLayer.push({
            'gtm.start': Date.now(),
            event: 'gtm.js'
        });

        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(containerId);
        script.addEventListener('load', function () {
            tagManagerLoading = false;
            tagManagerLoaded = true;
        });
        script.addEventListener('error', function () {
            tagManagerLoading = false;
            updateAnalyticsConsent('denied');
            savePreference('denied');
            errorMessage.hidden = false;
            showBanner(false);
            console.error('Google Tag Manager failed to load.');
        });
        document.head.appendChild(script);
    }

    choiceButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const choice = button.dataset.consentChoice;
            const previousChoice = readPreference();
            const saved = savePreference(choice);

            if (choice === 'denied') {
                if (tagManagerLoaded || tagManagerLoading) updateAnalyticsConsent('denied');
                clearAnalyticsCookies();
            }

            if (!saved) {
                errorMessage.hidden = false;
                return;
            }

            hideBanner();
            if (choice === 'granted') loadTagManager();
            if (choice === 'denied' && previousChoice === 'granted' && (tagManagerLoaded || tagManagerLoading)) {
                window.location.reload();
            }
        });
    });

    settingsButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            if (banner.hidden) {
                showBanner(true);
            } else {
                hideBanner();
            }
        });
    });

    const preference = readPreference();
    if (preference === 'granted') {
        loadTagManager();
    } else if (preference !== 'denied') {
        showBanner(false);
    }
})();
