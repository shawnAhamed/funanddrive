(function () {
    const containerId = 'GTM-WVHP89Q9';
    const preferenceKey = 'funanddrive.analyticsConsent.v1';
    const messages = {
        en: {
            title: 'Privacy choices',
            description: 'Google Analytics is optional and stays off unless you allow it. If enabled, it measures visits and interactions. You can change your choice later using Cookie settings.',
            privacy: 'Privacy notice',
            allow: 'Allow analytics',
            reject: 'Reject analytics',
            settings: 'Cookie settings'
        },
        cs: {
            title: 'Nastavení soukromí',
            description: 'Google Analytics je volitelný a zůstane vypnutý, dokud jej nepovolíte. Po zapnutí měří návštěvy a interakce. Volbu můžete později změnit v nastavení cookies.',
            privacy: 'Informace o ochraně osobních údajů',
            allow: 'Povolit analytiku',
            reject: 'Odmítnout analytiku',
            settings: 'Nastavení cookies'
        }
    };

    let tagManagerLoaded = false;
    let banner;
    let title;
    let description;
    let privacyLink;
    let allowButton;
    let rejectButton;

    function getLanguage() {
        return document.documentElement.lang === 'cs' ? 'cs' : 'en';
    }

    function readPreference() {
        try {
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
            return false;
        }
    }

    function setAnalyticsConsent(value) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () {
            window.dataLayer.push(arguments);
        };
        window.gtag('consent', 'update', {
            analytics_storage: value,
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
    }

    function clearAnalyticsCookies() {
        document.cookie.split(';').forEach(function (cookie) {
            const name = cookie.trim().split('=')[0];
            if (name !== '_ga' && !name.startsWith('_ga_')) return;

            document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
            document.cookie = name + '=; Max-Age=0; path=/; domain=' +
                window.location.hostname + '; SameSite=Lax';
        });
    }

    function loadTagManager() {
        if (tagManagerLoaded) return;

        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () {
            window.dataLayer.push(arguments);
        };
        window.gtag('consent', 'default', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        window.gtag('consent', 'update', {
            analytics_storage: 'granted',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
        });
        window.dataLayer.push({
            'gtm.start': Date.now(),
            event: 'gtm.js'
        });

        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(containerId);
        script.addEventListener('error', function () {
            tagManagerLoaded = false;
            console.error('Google Tag Manager failed to load.');
        });
        document.head.appendChild(script);
        tagManagerLoaded = true;
    }

    function showBanner(focusTitle) {
        banner.hidden = false;
        document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
            button.setAttribute('aria-expanded', 'true');
        });
        if (focusTitle) title.focus();
    }

    function hideBanner() {
        banner.hidden = true;
        document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
            button.setAttribute('aria-expanded', 'false');
        });
    }

    function updateLanguage() {
        const text = messages[getLanguage()];
        title.textContent = text.title;
        description.textContent = text.description;
        privacyLink.textContent = text.privacy;
        privacyLink.href = 'privacy.html?lang=' + getLanguage();
        allowButton.textContent = text.allow;
        rejectButton.textContent = text.reject;

        document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
            button.textContent = text.settings;
        });
    }

    function createBanner() {
        banner = document.createElement('aside');
        banner.id = 'cookieConsentBanner';
        banner.className = 'cookie-consent-banner';
        banner.hidden = true;
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-labelledby', 'cookieConsentTitle');

        const copy = document.createElement('div');
        copy.className = 'cookie-consent-copy';

        title = document.createElement('h2');
        title.id = 'cookieConsentTitle';
        title.tabIndex = -1;

        description = document.createElement('p');
        privacyLink = document.createElement('a');

        copy.append(title, description, document.createTextNode(' '), privacyLink);

        const actions = document.createElement('div');
        actions.className = 'cookie-consent-actions';

        allowButton = document.createElement('button');
        allowButton.type = 'button';
        allowButton.className = 'cookie-consent-accept';
        allowButton.addEventListener('click', function () {
            savePreference('granted');
            hideBanner();
            if (tagManagerLoaded) {
                setAnalyticsConsent('granted');
            } else {
                loadTagManager();
            }
        });

        rejectButton = document.createElement('button');
        rejectButton.type = 'button';
        rejectButton.addEventListener('click', function () {
            const wasGranted = readPreference() === 'granted';
            const preferenceSaved = savePreference('denied');
            hideBanner();
            if (tagManagerLoaded) setAnalyticsConsent('denied');
            clearAnalyticsCookies();
            if (wasGranted && tagManagerLoaded && preferenceSaved) window.location.reload();
        });

        actions.append(allowButton, rejectButton);
        banner.append(copy, actions);
        document.body.appendChild(banner);

        document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
            button.type = 'button';
            button.setAttribute('aria-controls', banner.id);
            button.setAttribute('aria-expanded', 'false');
            button.addEventListener('click', function () {
                showBanner(true);
            });
        });

        updateLanguage();
    }

    createBanner();

    const preference = readPreference();
    if (preference === 'granted') {
        loadTagManager();
    } else if (preference !== 'denied') {
        showBanner(false);
    }

    new MutationObserver(updateLanguage).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang']
    });
})();
