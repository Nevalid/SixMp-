export type AppLocale = 'ru' | 'en' | 'de';

export function resolveLocale(language?: string | null): AppLocale {
  const normalized = (language ?? '').trim().toLowerCase();
  if (normalized === 'english' || normalized === 'en') return 'en';
  if (normalized === 'deutsch' || normalized === 'de' || normalized === 'german') return 'de';
  return 'ru';
}

export function pickText(locale: AppLocale, ru: string, en: string, de?: string): string {
  if (locale === 'en') return en;
  if (locale === 'de') return de ?? en;
  return ru;
}

export function formatNumberLocale(locale: AppLocale, value: number): string {
  const intlLocale = locale === 'en' ? 'en-US' : locale === 'de' ? 'de-DE' : 'ru-RU';
  return new Intl.NumberFormat(intlLocale).format(Math.max(0, Math.floor(value)));
}

export interface Messages {
  common: {
    success: string;
    error: string;
    cancel: string;
    close: string;
    save: string;
    reset: string;
    edit: string;
    copy: string;
    copied: string;
    delete: string;
    back: string;
    online: string;
    offline: string;
    play: string;
    launching: string;
    open: string;
    all: string;
  };
  nav: {
    play: string;
    directIp: string;
    host: string;
    news: string;
    forum: string;
    discord: string;
    topup: string;
    merch: string;
    wiki: string;
    mods: string;
    admin: string;
    settings: string;
    signInSixMp: string;
    mainNavLabel: string;
    closeMenu: string;
    closeNavPanel: string;
    hostRunningTitle: string;
    sidebarCoverAlt: string;
  };
  titleBar: {
    openNavMenu: string;
    openF8Title: string;
    f8Console: string;
    minimize: string;
    restore: string;
    maximize: string;
    closeLauncher: string;
  };
  splash: {
    loadingInfo: string;
    loadingInfoAria: string;
    checkingUpdates: string;
    updatingLauncher: string;
    checkingAria: string;
    updatingAria: string;
    mbOf: string;
    skipToLauncher: string;
  };
  auth: {
    subtitle: string;
    nicknameLabel: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    rememberMe: string;
    publicPc: string;
    createAccount: string;
    signIn: string;
    alreadyHaveAccount: string;
    registration: string;
    playWithoutId: string;
    forgotPassword: string;
    recover: string;
    guestBanner: string;
    langBadge: string;
    errEmail: string;
    errPasswordLen: string;
    errNickname: string;
    errPasswordMatch: string;
    accountCreated: string;
    welcomeBack: string;
    guestSignedIn: string;
    recoverNeedEmail: string;
    recoverSent: string;
  };
  play: {
    sectionAria: string;
    playingNow: string;
    recommendedTitle: string;
    recentTitle: string;
    chooseServer: string;
    portLabel: string;
    allServers: string;
    filterAll: string;
    filterFavorites: string;
    filterRp: string;
    filterDev: string;
    searchPlaceholder: string;
    searchAria: string;
    emptyTitle: string;
    emptySubtitle: string;
    showAllServers: string;
    quickGuideTitle: string;
    watchVideo: string;
    latestUpdatesTitle: string;
    serverOnlineTitle: string;
    serverOfflineTitle: string;
    statusOnlineAria: string;
    statusOfflineAria: string;
    multiplierTitle: string;
    addFavoriteAria: string;
    removeFavoriteAria: string;
    playServerAria: string;
    inspectServerTitle: string;
    promoPosterAlt: string;
  };
  settings: {
    dialogAria: string;
    title: string;
    closeAria: string;
    navAria: string;
    tabGeneral: string;
    tabAdvanced: string;
    tabMods: string;
    launcherVersion: string;
    regionTitle: string;
    regionDesc: string;
    languageTitle: string;
    languageDesc: string;
    volumeTitle: string;
    volumeDesc: string;
    mpFolderTitle: string;
    mpFolderDesc: string;
    openBtn: string;
    minimizeTitle: string;
    minimizeDesc: string;
    hiddenServersTitle: string;
    hiddenServersDesc: string;
    gtaPathPrompt: string;
    sixmpPathPrompt: string;
    savePathBtn: string;
    gtaLegacyTitle: string;
    gtaLegacyDesc: string;
    sixmpPathTitle: string;
    sixmpPathDesc: string;
    changeBtn: string;
    clearBackupsTitle: string;
    clearBackupsDesc: string;
    clearBtn: string;
    clearCacheTitle: string;
    clearCacheDesc: string;
    muteUiTitle: string;
    muteUiDesc: string;
    fixAclTitle: string;
    fixAclDesc: string;
    fixBtn: string;
    verifyFilesTitle: string;
    verifyFilesDesc: string;
    verifyBtn: string;
    reinstallDxTitle: string;
    reinstallDxDesc: string;
    installBtn: string;
    deleteProjectTitle: string;
    deleteProjectDesc: string;
    deleteBtn: string;
    nicknameLabel: string;
    runtimeLabel: string;
    masterUrlLabel: string;
    defaultPortLabel: string;
    cliArgsLabel: string;
    discordRpcTitle: string;
    discordRpcDesc: string;
    f8ConsoleTitle: string;
    f8ConsoleDesc: string;
    autoProbeTitle: string;
    autoProbeDesc: string;
    saveSettingsBtn: string;
    toastRegion: string;
    toastLanguage: string;
    toastFolder: string;
    toastMinOn: string;
    toastMinOff: string;
    toastHiddenOn: string;
    toastHiddenOff: string;
    toastInvalidPath: string;
    toastPathUpdated: string;
    toastBackupsCleared: string;
    toastCacheCleared: string;
    toastSoundsMuted: string;
    toastSoundsEnabled: string;
    toastAclFixed: string;
    toastDxInstalled: string;
    toastStopActiveSession: string;
    toastNeedNickname: string;
    toastInvalidPort: string;
    toastModsSaved: string;
    toastResetDone: string;
  };
  news: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    sortAria: string;
    filterAria: string;
    sortNewest: string;
    sortOldest: string;
    sortPopular: string;
    filterAll: string;
    emptyTitle: string;
    emptySubtitle: string;
    backToList: string;
    likeAria: string;
    openArticleAria: string;
  };
  mods: {
    title: string;
    subtitle: string;
    addLuaBtn: string;
    oneClickBtn: string;
    oneClickOn: string;
    oneClickOff: string;
    searchPlaceholder: string;
    searchAria: string;
    categoryAria: string;
    categoryAllLabel: string;
    installedSection: string;
    installedAria: string;
    emptyInstalledTitle: string;
    emptyInstalledDesc: string;
    librarySection: string;
    libraryAria: string;
    allInstalledDesc: string;
    badgeNew: string;
    processing: string;
    executing: string;
    install: string;
    uninstall: string;
    modAuthor: string;
    copyModLinkAria: string;
    linkCopied: string;
    fullscreenPreviewAria: string;
    expandImageAria: string;
    closePreviewAria: string;
    vmActive: string;
    vmEnable: string;
    vmEnabledToast: string;
    vmDisabledToast: string;
    modInstalledToast: string;
    modRemovedToast: string;
    mbUnit: string;
    scriptsUnit: string;
    addFormTitle: string;
    resourceNameLabel: string;
    authorLabel: string;
    manifestLabel: string;
    verifyAndAddBtn: string;
    errResourceName: string;
    resourceAddedToast: string;
  };
  host: {
    title: string;
    subtitle: string;
    sectionAria: string;
    toggleTitle: string;
    toggleDesc: string;
    lobbyCodeTitle: string;
    lobbyCodeDesc: string;
    showCodeAria: string;
    hideCodeAria: string;
    copyCodeBtn: string;
    newCodeBtn: string;
    howToTitle: string;
    activeHostAria: string;
    runningHeading: string;
    lobbyCodeInline: string;
    copyIpBtn: string;
    ipCopiedBtn: string;
    joinOwnLobbyBtn: string;
    playerSlotsLabel: string;
    worldHostLabel: string;
    waitingFirstPlayer: string;
    portForwardLabel: string;
    toastCodeCopied: string;
    toastIpCopied: string;
  };
  directIp: {
    title: string;
    subtitlePrefix: string;
    subtitlePort: string;
    profileLabel: string;
    inputLabel: string;
    lobbyCodePlaceholder: string;
    lobbyCodeAria: string;
    probeBtn: string;
    connectBtn: string;
    quickNodes: string;
    playersLabel: string;
    engineVersion: string;
    scripting: string;
    resourcesLabel: string;
    activePlayers: string;
    historyTitle: string;
    clearHistoryBtn: string;
    historyEmpty: string;
    removeHistoryAria: string;
    errLobbyCode: string;
    errInvalidAddress: string;
    errProbeFailed: string;
    errServerUnavailable: string;
    historyClearedToast: string;
  };
  links: {
    confirmTitle: string;
    copyLinkAria: string;
    linkCopiedToast: string;
    goBtn: string;
    cancelBtn: string;
    editTitle: string;
    sectionLabel: string;
    urlPlaceholder: string;
    submitEditBtn: string;
    invalidUrl: string;
  };
  launch: {
    checkingFiles: string;
    probingEndpoints: string;
    initMlua: string;
    connected: string;
    pleaseWait: string;
    cancelLaunch: string;
    launchAria: string;
    launchCancelled: string;
    connectedTo: string;
    failedToLaunch: string;
    ipcError: string;
    bannerLaunched: string;
    f8LogsBtn: string;
    disconnectBtn: string;
    sessionClosed: string;
    minimizedText: string;
    minimizedSession: string;
    minimizedReady: string;
    restoreWindowBtn: string;
    closePromptTitle: string;
    closePromptDesc: string;
    minimizeBgBtn: string;
    stayBtn: string;
    maintenancePrefix: string;
  };
  f8: {
    dialogAria: string;
    waitingConnection: string;
    serverPrefix: string;
    clearAria: string;
    closeAria: string;
    hintsLabel: string;
    inputPlaceholder: string;
    inputAria: string;
    executeBtn: string;
  };
  modals: {
    guideTitle: string;
    guideAria: string;
    closeGuideAria: string;
    playingLabel: string;
    pausedLabel: string;
    pauseBtn: string;
    resumeBtn: string;
    goToDirectIpBtn: string;
    closeArticleAria: string;
    serverInfoAria: string;
    closeServerAria: string;
    onlineLabel: string;
    pingLabel: string;
    runtimeLabel: string;
    activeResourcesLabel: string;
    playersOnNodeLabel: string;
    probingPlayers: string;
    playersHidden: string;
  };
  community: {
    forumTitle: string;
    forumSubtitle: string;
    createTopicBtn: string;
    hideFormBtn: string;
    topicsCount: string;
    topicTitleLabel: string;
    topicTitlePlaceholder: string;
    topicCategoryLabel: string;
    topicBodyLabel: string;
    topicBodyPlaceholder: string;
    publishTopicBtn: string;
    emptyForum: string;
    authorPrefix: string;
    repliesSuffix: string;
    justNow: string;
    errEmptyTopic: string;
    topicPublishedToast: string;
    discordTitle: string;
    discordSubtitle: string;
    rpcEnabled: string;
    rpcDisabled: string;
    rpcCardAria: string;
    rpcCardTitle: string;
    rpcCardDesc: string;
    showPayload: string;
    hidePayload: string;
    playingLauncher: string;
    sessionTime: string;
    syncLabel: string;
    collectiveDesc: string;
    membersCount: string;
    onlineNowCount: string;
    githubRepoBtn: string;
    copyInviteBtn: string;
    inviteCopiedBtn: string;
    inviteCopiedToast: string;
    rpcOnToast: string;
    rpcOffToast: string;
    statusInGame: string;
    statusDisabled: string;
    statusOnline: string;
  };
  store: {
    topupTitle: string;
    topupSubtitle: string;
    instantNoFee: string;
    amountLabel: string;
    paymentMethodLabel: string;
    topupBtn: string;
    availableBalance: string;
    activeRub: string;
    txHistoryTitle: string;
    errAmountRange: string;
    topupSuccessToast: string;
    merchTitle: string;
    merchSubtitle: string;
    availableLabel: string;
    orderBtn: string;
    orderSuccessToast: string;
    insufficientFundsToast: string;
    purchasePrefix: string;
    amountPlaceholder: string;
    emailPlaceholder: string;
    chooseMethodTitle: string;
    pmBank: string;
    pmEuCards: string;
    pmSteam: string;
    pmUsdtTrc: string;
    pmUsdtErc: string;
    pmBitcoin: string;
    pmEthereum: string;
    pmOtherCrypto: string;
    agreeOfferPrefix: string;
    agreeOfferLink: string;
    agreeActivation: string;
    fillFormCta: string;
    proceedToPayCta: string;
    aboutDonateTitle: string;
    aboutDonateDesc1: string;
    aboutDonateDesc2: string;
    exchangeRateLabel: string;
    offerModalTitle: string;
    offerModalBody: string;
  };
  wiki: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    sectionsHeading: string;
    notFound: string;
    codeCopiedToast: string;
  };
  admin: {
    title: string;
    rootBadge: string;
    subtitle: string;
    accountBalance: string;
    tabsAria: string;
    tabServers: string;
    tabMods: string;
    tabNews: string;
    tabWiki: string;
    tabBalance: string;
    tabLinks: string;
    editServerTitle: string;
    addServerTitle: string;
    serverNameLabel: string;
    serverAddrLabel: string;
    categoryLabel: string;
    runtimeLabel: string;
    onlineLabel: string;
    slotsLabel: string;
    tagXLabel: string;
    statusLabel: string;
    descLabel: string;
    saveChangesBtn: string;
    addServerBtn: string;
    playersShort: string;
    createServerHeader: string;
    editServerHeader: string;
    serverNamePlaceholder: string;
    serverAddrPlaceholder: string;
    slotsLimitNote: string;
    createServerBtn: string;
    deleteWarnTitle: string;
    deleteWarnQuestion: string;
    deleteWarnSub: string;
    confirmYes: string;
    confirmNo: string;
    serverBootingTitle: string;
    joinServerBtn: string;
    editModTitle: string;
    addModTitle: string;
    modNameLabel: string;
    versionLabel: string;
    cardStyleLabel: string;
    authorLabel: string;
    installedCheck: string;
    newBadgeCheck: string;
    saveModBtn: string;
    addModBtn: string;
    installedBadge: string;
    libraryBadge: string;
    editNewsTitle: string;
    addNewsTitle: string;
    newsTitleLabel: string;
    pubDateLabel: string;
    coverLabel: string;
    summaryLabel: string;
    bodyLabel: string;
    saveNewsBtn: string;
    publishNewsBtn: string;
    editWikiTitle: string;
    addWikiTitle: string;
    wikiTitleLabel: string;
    wikiSubLabel: string;
    wikiBodyLabel: string;
    wikiCodeFileLabel: string;
    wikiCodeLabel: string;
    wikiBulletsLabel: string;
    saveWikiBtn: string;
    addWikiBtn: string;
    grantTitle: string;
    grantDesc: string;
    grantNickLabel: string;
    grantAmountLabel: string;
    grantReasonLabel: string;
    grantBtn: string;
    exactBalanceLabel: string;
    setExactBtn: string;
    recentTxTitle: string;
    currentBalanceLabel: string;
    navLinksTitle: string;
    navLinksDesc: string;
    bannerSectionTitle: string;
    bannerTextLabel: string;
    showBannerCheck: string;
    maintenanceCheck: string;
    applyStatusBtn: string;
    quickToolsTitle: string;
    testToastBtn: string;
    resetContentBtn: string;
    auditTitle: string;
    auditCount: string;
    auditEmpty: string;
  };
}

export const MESSAGES: Record<AppLocale, Messages> = {
  ru: {
    common: {
      success: 'Успешно',
      error: 'Ошибка',
      cancel: 'Отмена',
      close: 'Закрыть',
      save: 'Сохранить',
      reset: 'Сбросить',
      edit: 'Изменить',
      copy: 'Копировать',
      copied: 'Скопировано',
      delete: 'Удалить',
      back: 'Вернуться назад',
      online: 'Онлайн',
      offline: 'Офлайн',
      play: 'ИГРАТЬ',
      launching: 'ЗАПУСК...',
      open: 'Перейти',
      all: 'Все',
    },
    nav: {
      play: 'Играть',
      directIp: 'Ввести IP',
      host: 'Хост',
      news: 'Новости',
      forum: 'Форум',
      discord: 'Discord',
      topup: 'Пополнить счёт',
      merch: 'Магазин мерча',
      wiki: 'Вики',
      mods: 'Моды',
      admin: 'Админ-панель',
      settings: 'Настройки',
      signInSixMp: 'Войти в SixMp ID',
      mainNavLabel: 'Основная навигация',
      closeMenu: 'Закрыть меню',
      closeNavPanel: 'Закрыть панель навигации',
      hostRunningTitle: 'Сервер запущен',
      sidebarCoverAlt: 'Обложка SixMp Launcher',
    },
    titleBar: {
      openNavMenu: 'Открыть меню навигации',
      openF8Title: 'Открыть консоль SixM (F8)',
      f8Console: 'F8 Консоль',
      minimize: 'Свернуть окно',
      restore: 'Восстановить размер окна',
      maximize: 'Развернуть окно',
      closeLauncher: 'Закрыть лаунчер',
    },
    splash: {
      loadingInfo: 'Загрузка информации',
      loadingInfoAria: 'Загрузка информации SixMp',
      checkingUpdates: 'Проверка обновлений',
      updatingLauncher: 'Обновление лаунчера',
      checkingAria: 'SixMp Launcher — Проверка обновлений',
      updatingAria: 'SixMp Launcher — Обновление лаунчера',
      mbOf: 'из',
      skipToLauncher: 'Перейти в лаунчер',
    },
    auth: {
      subtitle: 'Добро пожаловать в личный кабинет. Войдите в аккаунт или зарегистрируйте новый.',
      nicknameLabel: 'Игровой никнейм (SixMp ID)',
      emailLabel: 'Электронная почта',
      emailPlaceholder: 'Введите email',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Введите пароль',
      showPassword: 'Показать пароль',
      hidePassword: 'Скрыть пароль',
      confirmPasswordLabel: 'Подтвердите пароль',
      confirmPasswordPlaceholder: 'Повторите пароль',
      rememberMe: 'Запомнить меня',
      publicPc: 'Чужой компьютер',
      createAccount: 'СОЗДАТЬ АККАУНТ',
      signIn: 'ВОЙТИ',
      alreadyHaveAccount: 'УЖЕ ЕСТЬ АККАУНТ',
      registration: 'РЕГИСТРАЦИЯ',
      playWithoutId: 'ИГРАТЬ БЕЗ SIXMP ID',
      forgotPassword: 'Забыли пароль?',
      recover: 'Восстановить',
      guestBanner: 'SixMp ID пока не нужен — можно продолжить как гость',
      langBadge: 'РУССКИЙ',
      errEmail: 'Укажите корректную электронную почту',
      errPasswordLen: 'Пароль должен содержать минимум 4 символа',
      errNickname: 'Укажите игровой никнейм SixMp ID',
      errPasswordMatch: 'Пароли не совпадают',
      accountCreated: 'Аккаунт SixMp ID создан',
      welcomeBack: 'Добро пожаловать',
      guestSignedIn: 'Вход выполнен в гостевом режиме SixMp',
      recoverNeedEmail: 'Сначала введите email для восстановления',
      recoverSent: 'Инструкция отправлена на',
    },
    play: {
      sectionAria: 'Выбор сервера SixMp',
      playingNow: 'Сейчас играют:',
      recommendedTitle: 'СОВЕТУЕМ ДЛЯ НОВИЧКОВ',
      recentTitle: 'ВЫ ЗАХОДИЛИ В ПОСЛЕДНИЙ РАЗ',
      chooseServer: 'Выберите сервер:',
      portLabel: 'Порт: 30120',
      allServers: 'ВСЕ СЕРВЕРА',
      filterAll: 'Все',
      filterFavorites: 'Избранные',
      filterRp: 'RP',
      filterDev: 'Dev / LARP',
      searchPlaceholder: 'Поиск сервера, IP или рантайма (LARP, GIMZZY)...',
      searchAria: 'Поиск сервера',
      emptyTitle: 'Серверы не найдены',
      emptySubtitle: 'Сбросьте фильтр или подключитесь напрямую через раздел «Ввести IP».',
      showAllServers: 'Показать все серверы',
      quickGuideTitle: 'КРАТКИЙ ГАЙД ПО ИГРЕ',
      watchVideo: 'Смотреть видео',
      latestUpdatesTitle: 'ПОСЛЕДНИЕ ОБНОВЛЕНИЯ',
      serverOnlineTitle: 'Сервер онлайн',
      serverOfflineTitle: 'Сервер недоступен',
      statusOnlineAria: 'Статус: онлайн',
      statusOfflineAria: 'Статус: офлайн',
      multiplierTitle: 'Множитель / режим узла',
      addFavoriteAria: 'Добавить в избранное',
      removeFavoriteAria: 'Убрать из избранного',
      playServerAria: 'Играть на сервере',
      inspectServerTitle: 'Открыть /info.json и список игроков',
      promoPosterAlt: 'Промо-постер SixMp — ИГРАЙ ВМЕСТЕ С НАМИ',
    },
    settings: {
      dialogAria: 'Настройки лаунчера SixMp',
      title: 'Настройки',
      closeAria: 'Закрыть настройки',
      navAria: 'Разделы настроек',
      tabGeneral: 'Основное',
      tabAdvanced: 'Дополнительно',
      tabMods: 'Модификации',
      launcherVersion: 'Версия лаунчера 0.4.0',
      regionTitle: 'Регион',
      regionDesc: 'Выберите регион для подключения',
      languageTitle: 'Язык',
      languageDesc: 'Настройте язык интерфейса и системных уведомлений лаунчера',
      volumeTitle: 'Громкость интерфейса',
      volumeDesc: 'Измените громкость звуков интерфейса и уведомлений',
      mpFolderTitle: 'Папка с файлами мультиплеера',
      mpFolderDesc: 'Откройте папку с установленными файлами и пользовательскими данными',
      openBtn: 'ОТКРЫТЬ',
      minimizeTitle: 'Сворачивать лаунчер после запуска игры',
      minimizeDesc: 'Лаунчер будет автоматически сворачиваться при запуске игры',
      hiddenServersTitle: 'Показывать скрытые сервера',
      hiddenServersDesc: 'Отображать сервера, скрытые из основного списка',
      gtaPathPrompt: 'Укажите путь установки GTA VI Legacy',
      sixmpPathPrompt: 'Укажите путь установки SixMp',
      savePathBtn: 'Сохранить путь',
      gtaLegacyTitle: 'Сменить место установки GTA VI Legacy',
      gtaLegacyDesc: 'Укажите новую папку для хранения файлов оригинальной версии игры',
      sixmpPathTitle: 'Сменить место установки SixMp',
      sixmpPathDesc: 'Измените директорию установки клиента и игровых файлов проекта',
      changeBtn: 'СМЕНИТЬ',
      clearBackupsTitle: 'Очистить резервные копии и временные файлы',
      clearBackupsDesc: 'Удалите временные данные и старые резервные копии лаунчера',
      clearBtn: 'ОЧИСТИТЬ',
      clearCacheTitle: 'Очистить кэш изображений',
      clearCacheDesc: 'Сбросить локальный кэш картинок, иконок и звуков',
      muteUiTitle: 'Отключить звуки интерфейса',
      muteUiDesc: 'Отключает все звуковые эффекты при нажатии кнопок и переключении вкладок',
      fixAclTitle: 'Починить права доступа к файлам игры',
      fixAclDesc: 'Восстановите корректные права доступа для стабильной работы клиента',
      fixBtn: 'ПОЧИНИТЬ',
      verifyFilesTitle: 'Принудительно проверить файлы игры',
      verifyFilesDesc: 'Запустите полную проверку файлов на наличие ошибок и повреждений',
      verifyBtn: 'ПРОВЕРИТЬ',
      reinstallDxTitle: 'Переустановить DirectX',
      reinstallDxDesc: 'Установите компоненты DirectX, без которых игра не запускается',
      installBtn: 'УСТАНОВИТЬ',
      deleteProjectTitle: 'Удалить файлы проекта',
      deleteProjectDesc: 'Освободите место на диске, удалив игровые файлы неиспользуемого профиля',
      deleteBtn: 'УДАЛИТЬ',
      nicknameLabel: 'Игровой никнейм (SixMp ID)',
      runtimeLabel: 'Рантайм запуска по умолчанию',
      masterUrlLabel: 'URL мастер-списка (sixm-master)',
      defaultPortLabel: 'Порт по умолчанию',
      cliArgsLabel: 'Параметры запуска CLI (sixm-client)',
      discordRpcTitle: 'Discord Rich Presence',
      discordRpcDesc: 'Транслировать статус сервера, IP и время сессии в Discord IPC',
      f8ConsoleTitle: 'Встроенная консоль F8',
      f8ConsoleDesc: 'Открывать отладочную консоль SixM по горячей клавише F8',
      autoProbeTitle: 'Авто-опрос /info.json и /players.json',
      autoProbeDesc: 'Загружать метаданные сервера перед запуском клиента',
      saveSettingsBtn: 'Сохранить настройки',
      toastRegion: 'Выбран регион:',
      toastLanguage: 'Язык интерфейса:',
      toastFolder: 'Папка:',
      toastMinOn: 'Сворачивание при запуске включено',
      toastMinOff: 'Сворачивание при запуске отключено',
      toastHiddenOn: 'Скрытые серверы отображаются',
      toastHiddenOff: 'Скрытые серверы скрыты',
      toastInvalidPath: 'Укажите корректный путь к папке',
      toastPathUpdated: 'Путь установки обновлён',
      toastBackupsCleared: 'Временные файлы очищены',
      toastCacheCleared: 'Кэш изображений и Lua очищен',
      toastSoundsMuted: 'Звуки интерфейса отключены',
      toastSoundsEnabled: 'Звуки интерфейса включены',
      toastAclFixed: 'Права доступа к файлам восстановлены',
      toastDxInstalled: 'Компоненты DirectX проверены и установлены',
      toastStopActiveSession: 'Сначала остановите активные сессии sixm-client',
      toastNeedNickname: 'Укажите никнейм игрока',
      toastInvalidPort: 'Порт должен быть от 1 до 65535',
      toastModsSaved: 'Параметры модификаций и клиента сохранены',
      toastResetDone: 'Настройки сброшены к стандартным',
    },
    news: {
      title: 'Новости проекта',
      subtitle: 'Следите за новостями проекта, узнавайте о новых возможностях и не пропускайте важные события игрового мира',
      searchPlaceholder: 'Поиск',
      searchAria: 'Поиск новостей',
      sortAria: 'Сортировка новостей',
      filterAria: 'Фильтр новостей',
      sortNewest: 'Сначала новые',
      sortOldest: 'Сначала старые',
      sortPopular: 'По популярности',
      filterAll: 'Фильтры',
      emptyTitle: 'Публикации не найдены',
      emptySubtitle: 'Измените поисковый запрос или сбросьте выбранный фильтр.',
      backToList: 'Вернуться назад',
      likeAria: 'Нравится публикация',
      openArticleAria: 'Открыть новость',
    },
    mods: {
      title: 'Моды',
      subtitle: 'Модификации, которые улучшат визуал, атмосферу и удобство игры.',
      addLuaBtn: 'Lua 5.4',
      oneClickBtn: 'УСТАНОВКА В ОДИН КЛИК',
      oneClickOn: 'Режим установки в один клик включен',
      oneClickOff: 'Режим установки в один клик отключен',
      searchPlaceholder: 'Поиск модов',
      searchAria: 'Поиск модов',
      categoryAria: 'Категории модов',
      categoryAllLabel: 'Категории',
      installedSection: 'Установленные',
      installedAria: 'Установленные моды',
      emptyInstalledTitle: 'Нет установленных модов',
      emptyInstalledDesc: 'Установите модификации из библиотеки ниже или измените поиск/фильтры.',
      librarySection: 'Библиотека модов',
      libraryAria: 'Библиотека модов',
      allInstalledDesc: 'Все подходящие моды уже установлены.',
      badgeNew: 'Новый',
      processing: 'ОБРАБОТКА...',
      executing: 'ВЫПОЛНЕНИЕ...',
      install: 'УСТАНОВИТЬ',
      uninstall: 'УДАЛИТЬ',
      modAuthor: 'Автор мода:',
      copyModLinkAria: 'Скопировать ссылку на мод',
      linkCopied: 'Ссылка скопирована',
      fullscreenPreviewAria: 'Открыть предпросмотр на весь экран',
      expandImageAria: 'Развернуть изображение мода',
      closePreviewAria: 'Закрыть предпросмотр',
      vmActive: 'Активен в VM',
      vmEnable: 'Включить в VM',
      vmEnabledToast: 'включён в VM',
      vmDisabledToast: 'отключён в VM',
      modInstalledToast: 'установлен',
      modRemovedToast: 'удалён',
      mbUnit: 'МБ',
      scriptsUnit: 'скрипт.',
      addFormTitle: 'Регистрация локального ресурса Lua 5.4',
      resourceNameLabel: 'Название ресурса',
      authorLabel: 'Автор',
      manifestLabel: 'Содержимое manifest.lua (mlua 5.4)',
      verifyAndAddBtn: 'Проверить и добавить',
      errResourceName: 'Укажите имя ресурса (например: my-custom-hud)',
      resourceAddedToast: 'Ресурс добавлен',
    },
    host: {
      title: 'Свой сервер (хост)',
      subtitle: 'Сервер работает прямо в лаунчере, саму игру хосту запускать не нужно. До 30 игроков, лобби держится, пока лаунчер открыт.',
      sectionAria: 'Управление своим сервером (хост)',
      toggleTitle: 'Запустить сервер на этом ПК',
      toggleDesc: 'Windows спросит, разрешить ли лаунчеру доступ к сети, — разрешите.',
      lobbyCodeTitle: 'Код лобби',
      lobbyCodeDesc: '6 букв и цифр. Его вводят игроки вместе с адресом сервера.',
      showCodeAria: 'Показать код лобби',
      hideCodeAria: 'Скрыть код лобби',
      copyCodeBtn: 'Копировать код',
      newCodeBtn: 'Новый код',
      howToTitle: 'Как запустить онлайн: 1. Включите сервер и скопируйте код. 2. Откройте порт в роутере и отправьте друзьям внешний IP и код. 3. Они вводят адрес в «Сервер», код в «Код лобби» и включают онлайн. Первый вошедший ведёт время, погоду и улицу; если он выйдет, ведущим станет следующий.',
      activeHostAria: 'Статус активного хоста',
      runningHeading: 'sixm-server запущен на этом ПК',
      lobbyCodeInline: 'Код лобби:',
      copyIpBtn: 'Копировать IP:порт',
      ipCopiedBtn: 'IP скопирован',
      joinOwnLobbyBtn: 'Войти в своё лобби',
      playerSlotsLabel: 'Слоты игроков',
      worldHostLabel: 'Ведущий мира (время / погода)',
      waitingFirstPlayer: 'Ожидается первый игрок',
      portForwardLabel: 'Порт проброса (TCP/UDP)',
      toastCodeCopied: 'Код лобби скопирован',
      toastIpCopied: 'Адрес скопирован',
    },
    directIp: {
      title: 'Прямое подключение по IP',
      subtitlePrefix: 'Запрос /info.json и подключение к выделенному sixm-server',
      subtitlePort: 'порт',
      profileLabel: 'Профиль:',
      inputLabel: 'Сервер (IP:порт) и код лобби (если подключаетесь к хосту)',
      lobbyCodePlaceholder: 'Код лобби',
      lobbyCodeAria: 'Код лобби',
      probeBtn: 'Опросить /info.json',
      connectBtn: 'Подключиться',
      quickNodes: 'Быстрые узлы:',
      playersLabel: 'Игроки:',
      engineVersion: 'Движок / Версия',
      scripting: 'Скриптинг',
      resourcesLabel: 'Ресурсы (/info.json)',
      activePlayers: 'Активные игроки (/players.json)',
      historyTitle: 'История подключений',
      clearHistoryBtn: 'Очистить историю',
      historyEmpty: 'История подключений пока пуста. Подключитесь к серверу, чтобы сохранить адрес.',
      removeHistoryAria: 'Удалить из истории',
      errLobbyCode: 'Код лобби должен состоять из 6 букв и цифр',
      errInvalidAddress: 'Некорректный адрес',
      errProbeFailed: 'Ошибка запроса к локальному прокси лаунчера',
      errServerUnavailable: 'Сервер недоступен',
      historyClearedToast: 'История подключений очищена',
    },
    links: {
      confirmTitle: 'Вы точно хотите перейти по ссылке?',
      copyLinkAria: 'Копировать ссылку',
      linkCopiedToast: 'Ссылка скопирована',
      goBtn: 'Перейти',
      cancelBtn: 'Отмена',
      editTitle: 'Редактировать ссылку',
      sectionLabel: 'Раздел:',
      urlPlaceholder: 'Введите ссылку',
      submitEditBtn: 'Изменить',
      invalidUrl: 'Введите корректную ссылку',
    },
    launch: {
      checkingFiles: 'Проверка файлов',
      probingEndpoints: 'Запрос /info.json и /players.json',
      initMlua: 'Инициализация mlua 5.4 и sixm-client',
      connected: 'Подключение установлено',
      pleaseWait: 'Пожалуйста, подождите',
      cancelLaunch: 'ОТМЕНА',
      launchAria: 'Запуск SixMp',
      launchCancelled: 'Запуск клиента отменён',
      connectedTo: 'Подключено к',
      failedToLaunch: 'Не удалось запустить sixm-client',
      ipcError: 'Не удалось подключиться к',
      bannerLaunched: 'Запущен sixm-client',
      f8LogsBtn: 'Логи F8',
      disconnectBtn: 'Отключиться',
      sessionClosed: 'Сессия sixm-client завершена',
      minimizedText: 'Лаунчер свернут в фоновый режим.',
      minimizedSession: 'Активная сессия:',
      minimizedReady: 'Готов к запуску.',
      restoreWindowBtn: 'Восстановить окно',
      closePromptTitle: 'Завершить работу SixMp?',
      closePromptDesc: 'В веб-превью окно нельзя закрыть системно, но вы можете свернуть лаунчер в фон или вернуться к списку серверов.',
      minimizeBgBtn: 'Свернуть в фон',
      stayBtn: 'Остаться',
      maintenancePrefix: 'Режим тех. работ · ',
    },
    f8: {
      dialogAria: 'Консоль SixM F8',
      waitingConnection: 'Ожидание подключения',
      serverPrefix: 'Сервер:',
      clearAria: 'Очистить консоль',
      closeAria: 'Закрыть консоль F8',
      hintsLabel: 'Подсказки:',
      inputPlaceholder: 'Введите команду (например: connect 127.0.0.1:30120)...',
      inputAria: 'Команда консоли F8',
      executeBtn: 'Выполнить',
    },
    modals: {
      guideTitle: 'Краткий видео-гайд: старт в SixMp',
      guideAria: 'Краткий гайд по SixMp',
      closeGuideAria: 'Закрыть видео-гайд',
      playingLabel: 'ВОСПРОИЗВЕДЕНИЕ',
      pausedLabel: 'ПАУЗА',
      pauseBtn: 'Пауза',
      resumeBtn: 'Продолжить',
      goToDirectIpBtn: 'Перейти к «Ввести IP»',
      closeArticleAria: 'Закрыть публикацию',
      serverInfoAria: 'Информация о сервере',
      closeServerAria: 'Закрыть окно сервера',
      onlineLabel: 'Онлайн',
      pingLabel: 'Пинг',
      runtimeLabel: 'Рантайм',
      activeResourcesLabel: 'Активные ресурсы (/info.json)',
      playersOnNodeLabel: 'Игроки на узле (/players.json)',
      probingPlayers: 'Опрос /players.json...',
      playersHidden: 'Список игроков скрыт узлом',
    },
    community: {
      forumTitle: 'Форум сообщества SixMp',
      forumSubtitle: 'Обсуждения разработки ресурсов Lua 5.4, настройка sixm-server и отладка рантаймов.',
      createTopicBtn: 'Создать тему',
      hideFormBtn: 'Скрыть форму',
      topicsCount: 'Тем:',
      topicTitleLabel: 'Заголовок темы',
      topicTitlePlaceholder: 'Например: Вопрос по RegisterNetEvent в mlua 5.4',
      topicCategoryLabel: 'Раздел',
      topicBodyLabel: 'Описание вопроса или предложения',
      topicBodyPlaceholder: 'Опишите задачу, версию sixm-server и шаги воспроизведения...',
      publishTopicBtn: 'Опубликовать тему',
      emptyForum: 'В выбранном разделе пока нет тем. Создайте первое обсуждение!',
      authorPrefix: 'Автор:',
      repliesSuffix: 'ответов',
      justNow: 'Только что',
      errEmptyTopic: 'Заполните заголовок и текст обсуждения',
      topicPublishedToast: 'Тема опубликована на форуме SixMp',
      discordTitle: 'Discord и Rich Presence',
      discordSubtitle: 'Официальный сервер разработчиков и живая трансляция статуса сессии в Discord IPC.',
      rpcEnabled: 'RPC включен',
      rpcDisabled: 'RPC отключен',
      rpcCardAria: 'Статус Discord Rich Presence',
      rpcCardTitle: 'Discord Rich Presence (discord-ipc-0)',
      rpcCardDesc: 'Автоматически обновляется при нажатии «ИГРАТЬ» или команде connect в консоли F8.',
      showPayload: 'Показать SET_ACTIVITY',
      hidePayload: 'Скрыть SET_ACTIVITY',
      playingLauncher: 'Играет в SixMp Launcher',
      sessionTime: 'Время сессии:',
      syncLabel: 'Синхронизация:',
      collectiveDesc: 'Обсуждение PR в DerpyLeader/SixM, помощь с настройкой sixm-server, сборки LARP / GIMZZY и анонсы релизов лаунчера SixMp.',
      membersCount: '4 820 участников',
      onlineNowCount: '640 онлайн сейчас',
      githubRepoBtn: 'Репозиторий GitHub',
      copyInviteBtn: 'Копировать инвайт',
      inviteCopiedBtn: 'Ссылка скопирована',
      inviteCopiedToast: 'Инвайт-ссылка Discord скопирована',
      rpcOnToast: 'Discord Rich Presence включен',
      rpcOffToast: 'Discord Rich Presence отключен',
      statusInGame: 'В игре',
      statusDisabled: 'Отключено',
      statusOnline: 'В сети',
    },
    store: {
      topupTitle: 'Пополнить счёт',
      topupSubtitle: 'Баланс аккаунта SixMp используется для поддержки серверов и заказа мерча.',
      instantNoFee: 'Мгновенное зачисление без комиссии',
      amountLabel: 'Сумма пополнения (₽)',
      paymentMethodLabel: 'Способ оплаты',
      topupBtn: 'Пополнить баланс',
      availableBalance: 'Доступный баланс',
      activeRub: 'ACTIVE · RUB',
      txHistoryTitle: 'История операций',
      errAmountRange: 'Укажите сумму пополнения от 100 до 100 000 ₽',
      topupSuccessToast: 'Счёт пополнен на',
      merchTitle: 'Магазин мерча SixMp',
      merchSubtitle: 'Официальная атрибутика проекта с поддержкой оплаты с баланса лаунчера.',
      availableLabel: 'Доступно:',
      orderBtn: 'Заказать',
      orderSuccessToast: 'Заказ оформлен:',
      insufficientFundsToast: 'Недостаточно средств на счёте лаунчера',
      purchasePrefix: 'Покупка:',
      amountPlaceholder: 'Введите сумму',
      emailPlaceholder: 'Введите вашу почту',
      chooseMethodTitle: 'ВЫБЕРИТЕ МЕТОД ОПЛАТЫ',
      pmBank: 'BANK',
      pmEuCards: 'ЕВРОПЕЙСКИЕ КАРТЫ',
      pmSteam: 'ОПЛАТА СКИНАМИ STEAM',
      pmUsdtTrc: 'USDT TETHER TRC-20',
      pmUsdtErc: 'USDT TETHER ERC-20',
      pmBitcoin: 'ОПЛАТА BITCOIN',
      pmEthereum: 'ОПЛАТА ETHEREUM',
      pmOtherCrypto: 'ОСТАЛЬНЫЕ КРИПТОВАЛЮТЫ',
      agreeOfferPrefix: 'Продолжая, я соглашаюсь с',
      agreeOfferLink: 'условиями оферты',
      agreeActivation:
        'Я согласен активировать контент в своей учетной записи SixMp, понимая, что после этого не смогу расторгнуть договор или получить возмещение.',
      fillFormCta: 'ЗАПОЛНИТЕ ФОРМУ И ВЫБЕРИТЕ МЕТОД ОПЛАТЫ',
      proceedToPayCta: 'ПЕРЕЙТИ К ОПЛАТЕ',
      aboutDonateTitle: 'О ДОНАТЕ',
      aboutDonateDesc1:
        'За SixMp Coins можно приобрести: уникальный транспорт, недвижимость, бизнес, игровую валюту, и многое другое. После оплаты SC будут начислены на ваш счёт в лаунчере автоматически.',
      aboutDonateDesc2:
        'В случае, если Вы неправильно ввели данные, перевода средств на нужный аккаунт не будет.',
      exchangeRateLabel: 'Курс валюты:',
      offerModalTitle: 'Условия оферты SixMp',
      offerModalBody:
        'Пополнение счёта SixMp Coins зачисляется мгновенно после подтверждения платежа. Пожалуйста, проверяйте корректность почты и выбранного метода оплаты перед проведением транзакции.',
    },
    wiki: {
      title: 'Вики и документация SixM',
      subtitle: 'Справочник по manifest.lua, API Lua 5.4 (mlua), консольным командам и рантаймам.',
      searchPlaceholder: 'Поиск по документации...',
      searchAria: 'Поиск по Вики',
      sectionsHeading: 'Разделы справочника',
      notFound: 'По запросу ничего не найдено:',
      codeCopiedToast: 'Фрагмент кода скопирован в буфер',
    },
    admin: {
      title: 'Админ-панель SixMp',
      rootBadge: 'Root доступ активен',
      subtitle: 'Управление серверами, модами, новостями, разделами Вики, выдачей баланса и внешними ссылками Форума / Discord.',
      accountBalance: 'Баланс счёта:',
      tabsAria: 'Разделы админ-панели',
      tabServers: 'Сервера',
      tabMods: 'Моды',
      tabNews: 'Новости',
      tabWiki: 'Вики',
      tabBalance: 'Выдача счёта',
      tabLinks: 'Ссылки и система',
      editServerTitle: 'Редактировать сервер',
      addServerTitle: 'Добавить сервер',
      serverNameLabel: 'Название сервера',
      serverAddrLabel: 'IP / Домен и порт',
      categoryLabel: 'Категория',
      runtimeLabel: 'Рантайм',
      onlineLabel: 'Онлайн',
      slotsLabel: 'Слоты',
      tagXLabel: 'Метка / X',
      statusLabel: 'Статус сервера',
      descLabel: 'Описание',
      saveChangesBtn: 'Сохранить изменения',
      addServerBtn: 'Добавить сервер',
      playersShort: 'игроков',
      createServerHeader: 'Создание сервера',
      editServerHeader: 'Изменения данных сервера',
      serverNamePlaceholder: 'Например: Test 1',
      serverAddrPlaceholder: 'Введите IP/домен и порт сервера',
      slotsLimitNote: 'На данный момент максимальный онлайн и количество слотов ограничено до 32',
      createServerBtn: 'Создать сервер',
      deleteWarnTitle: 'Предупреждение',
      deleteWarnQuestion: 'Вы действительно хотите сделать это?',
      deleteWarnSub: 'Это действие необратимо и его будет невозможно отменить',
      confirmYes: 'Да',
      confirmNo: 'Нет',
      serverBootingTitle: 'Происходит запуск нового сервера подождите!',
      joinServerBtn: 'Зайти',
      editModTitle: 'Редактировать мод',
      addModTitle: 'Добавить мод',
      modNameLabel: 'Название мода',
      versionLabel: 'Версия',
      cardStyleLabel: 'Оформление карточки',
      authorLabel: 'Автор',
      installedCheck: 'Установлен',
      newBadgeCheck: 'Метка «Новый»',
      saveModBtn: 'Сохранить мод',
      addModBtn: 'Добавить мод',
      installedBadge: 'Установлен',
      libraryBadge: 'Библиотека',
      editNewsTitle: 'Редактировать новость',
      addNewsTitle: 'Добавить новость',
      newsTitleLabel: 'Заголовок новости',
      pubDateLabel: 'Дата публикации',
      coverLabel: 'Обложка',
      summaryLabel: 'Краткое описание',
      bodyLabel: 'Текст статьи (абзацы через пустую строку)',
      saveNewsBtn: 'Сохранить новость',
      publishNewsBtn: 'Опубликовать новость',
      editWikiTitle: 'Редактировать статью Вики',
      addWikiTitle: 'Добавить статью Вики',
      wikiTitleLabel: 'Заголовок раздела',
      wikiSubLabel: 'Подзаголовок',
      wikiBodyLabel: 'Основной текст',
      wikiCodeFileLabel: 'Имя файла примера кода (опционально)',
      wikiCodeLabel: 'Пример кода (опционально)',
      wikiBulletsLabel: 'Пункты списка (каждый с новой строки)',
      saveWikiBtn: 'Сохранить раздел Вики',
      addWikiBtn: 'Добавить раздел Вики',
      grantTitle: 'Выдача пополнения счёта игроку',
      grantDesc: 'Средства мгновенно зачисляются на счёт лаунчера и фиксируются в истории операций.',
      grantNickLabel: 'Никнейм получателя',
      grantAmountLabel: 'Сумма начисления (₽)',
      grantReasonLabel: 'Причина / комментарий',
      grantBtn: 'Выдать средства на счёт',
      exactBalanceLabel: 'Установить точный баланс счёта (₽)',
      setExactBtn: 'Установить',
      recentTxTitle: 'Последние операции и выдачи',
      currentBalanceLabel: 'Текущий счёт:',
      navLinksTitle: 'Ссылки навигации лаунчера',
      navLinksDesc: 'При нажатии на «Форум» или «Discord» в боковой панели откроется подтверждение перехода по указанной здесь ссылке.',
      bannerSectionTitle: 'Глобальное объявление и статус лаунчера',
      bannerTextLabel: 'Текст баннера объявления',
      showBannerCheck: 'Показывать баннер объявления',
      maintenanceCheck: 'Режим тех. работ',
      applyStatusBtn: 'Применить статус',
      quickToolsTitle: 'Быстрые инструменты администратора',
      testToastBtn: 'Тест-уведомление',
      resetContentBtn: 'Сбросить контент по умолчанию',
      auditTitle: 'Журнал действий администратора',
      auditCount: 'Записей:',
      auditEmpty: 'Действия администратора появятся здесь после изменений.',
    },
  },
  en: {
    common: {
      success: 'Success',
      error: 'Error',
      cancel: 'Cancel',
      close: 'Close',
      save: 'Save',
      reset: 'Reset',
      edit: 'Edit',
      copy: 'Copy',
      copied: 'Copied',
      delete: 'Delete',
      back: 'Go back',
      online: 'Online',
      offline: 'Offline',
      play: 'PLAY',
      launching: 'LAUNCHING...',
      open: 'Open',
      all: 'All',
    },
    nav: {
      play: 'Play',
      directIp: 'Direct IP',
      host: 'Host',
      news: 'News',
      forum: 'Forum',
      discord: 'Discord',
      topup: 'Top Up',
      merch: 'Merch Store',
      wiki: 'Wiki',
      mods: 'Mods',
      admin: 'Admin Panel',
      settings: 'Settings',
      signInSixMp: 'Sign in with SixMp ID',
      mainNavLabel: 'Main navigation',
      closeMenu: 'Close menu',
      closeNavPanel: 'Close navigation panel',
      hostRunningTitle: 'Server is running',
      sidebarCoverAlt: 'SixMp Launcher cover',
    },
    titleBar: {
      openNavMenu: 'Open navigation menu',
      openF8Title: 'Open SixM Console (F8)',
      f8Console: 'F8 Console',
      minimize: 'Minimize window',
      restore: 'Restore window size',
      maximize: 'Maximize window',
      closeLauncher: 'Close launcher',
    },
    splash: {
      loadingInfo: 'Loading information',
      loadingInfoAria: 'SixMp Loading information',
      checkingUpdates: 'Checking for updates',
      updatingLauncher: 'Updating launcher',
      checkingAria: 'SixMp Launcher — Checking for updates',
      updatingAria: 'SixMp Launcher — Updating launcher',
      mbOf: 'of',
      skipToLauncher: 'Open launcher',
    },
    auth: {
      subtitle: 'Welcome to your personal account. Sign in or register a new one.',
      nicknameLabel: 'In-game nickname (SixMp ID)',
      emailLabel: 'Email address',
      emailPlaceholder: 'Enter email',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      confirmPasswordLabel: 'Confirm password',
      confirmPasswordPlaceholder: 'Repeat password',
      rememberMe: 'Remember me',
      publicPc: 'Public computer',
      createAccount: 'CREATE ACCOUNT',
      signIn: 'SIGN IN',
      alreadyHaveAccount: 'ALREADY HAVE AN ACCOUNT',
      registration: 'SIGN UP',
      playWithoutId: 'PLAY WITHOUT SIXMP ID',
      forgotPassword: 'Forgot password?',
      recover: 'Recover',
      guestBanner: 'SixMp ID is optional for now — you can continue as a guest',
      langBadge: 'ENGLISH',
      errEmail: 'Enter a valid email address',
      errPasswordLen: 'Password must be at least 4 characters',
      errNickname: 'Enter your SixMp ID nickname',
      errPasswordMatch: 'Passwords do not match',
      accountCreated: 'SixMp ID account created',
      welcomeBack: 'Welcome back',
      guestSignedIn: 'Signed in as SixMp guest',
      recoverNeedEmail: 'Enter your email address first',
      recoverSent: 'Instructions sent to',
    },
    play: {
      sectionAria: 'SixMp Server Selection',
      playingNow: 'Playing now:',
      recommendedTitle: 'RECOMMENDED FOR NEWCOMERS',
      recentTitle: 'RECENTLY PLAYED',
      chooseServer: 'Choose a server:',
      portLabel: 'Port: 30120',
      allServers: 'ALL SERVERS',
      filterAll: 'All',
      filterFavorites: 'Favorites',
      filterRp: 'RP',
      filterDev: 'Dev / LARP',
      searchPlaceholder: 'Search server, IP or runtime (LARP, GIMZZY)...',
      searchAria: 'Search servers',
      emptyTitle: 'No servers found',
      emptySubtitle: 'Reset the filter or connect directly using the Direct IP tab.',
      showAllServers: 'Show all servers',
      quickGuideTitle: 'QUICK GAME GUIDE',
      watchVideo: 'Watch video',
      latestUpdatesTitle: 'LATEST UPDATES',
      serverOnlineTitle: 'Server online',
      serverOfflineTitle: 'Server unavailable',
      statusOnlineAria: 'Status: online',
      statusOfflineAria: 'Status: offline',
      multiplierTitle: 'Node multiplier / mode',
      addFavoriteAria: 'Add to favorites',
      removeFavoriteAria: 'Remove from favorites',
      playServerAria: 'Play on server',
      inspectServerTitle: 'Open /info.json and player list',
      promoPosterAlt: 'SixMp Promo — PLAY WITH US',
    },
    settings: {
      dialogAria: 'SixMp Launcher Settings',
      title: 'Settings',
      closeAria: 'Close settings',
      navAria: 'Settings sections',
      tabGeneral: 'General',
      tabAdvanced: 'Advanced',
      tabMods: 'Modifications',
      launcherVersion: 'Launcher version 0.4.0',
      regionTitle: 'Region',
      regionDesc: 'Select a connection region',
      languageTitle: 'Language',
      languageDesc: 'Configure launcher interface and notification language',
      volumeTitle: 'Interface Volume',
      volumeDesc: 'Adjust UI sound effects and notification volume',
      mpFolderTitle: 'Multiplayer Files Folder',
      mpFolderDesc: 'Open folder with installed files and user data',
      openBtn: 'OPEN',
      minimizeTitle: 'Minimize launcher after game launch',
      minimizeDesc: 'The launcher will automatically minimize when starting the game',
      hiddenServersTitle: 'Show hidden servers',
      hiddenServersDesc: 'Display servers hidden from the main server list',
      gtaPathPrompt: 'Specify GTA VI Legacy installation path',
      sixmpPathPrompt: 'Specify SixMp installation path',
      savePathBtn: 'Save path',
      gtaLegacyTitle: 'Change GTA VI Legacy install location',
      gtaLegacyDesc: 'Choose a new folder for the original game files',
      sixmpPathTitle: 'Change SixMp install location',
      sixmpPathDesc: 'Change the client and game files directory',
      changeBtn: 'CHANGE',
      clearBackupsTitle: 'Clear backups and temporary files',
      clearBackupsDesc: 'Remove temporary launcher data and old backups',
      clearBtn: 'CLEAR',
      clearCacheTitle: 'Clear image cache',
      clearCacheDesc: 'Reset local cache for images, icons, and audio',
      muteUiTitle: 'Disable interface sounds',
      muteUiDesc: 'Disables all sound effects when clicking buttons and switching tabs',
      fixAclTitle: 'Repair game file permissions',
      fixAclDesc: 'Restore proper access permissions for stable client operation',
      fixBtn: 'REPAIR',
      verifyFilesTitle: 'Force verify game files',
      verifyFilesDesc: 'Run a full integrity check for corrupted or missing files',
      verifyBtn: 'VERIFY',
      reinstallDxTitle: 'Reinstall DirectX',
      reinstallDxDesc: 'Install DirectX runtime components required to launch the game',
      installBtn: 'INSTALL',
      deleteProjectTitle: 'Delete project files',
      deleteProjectDesc: 'Free up disk space by removing unused profile game files',
      deleteBtn: 'DELETE',
      nicknameLabel: 'In-game nickname (SixMp ID)',
      runtimeLabel: 'Default launch runtime',
      masterUrlLabel: 'Master list URL (sixm-master)',
      defaultPortLabel: 'Default port',
      cliArgsLabel: 'CLI launch arguments (sixm-client)',
      discordRpcTitle: 'Discord Rich Presence',
      discordRpcDesc: 'Broadcast server status, IP, and session timer to Discord IPC',
      f8ConsoleTitle: 'Built-in F8 Console',
      f8ConsoleDesc: 'Open the SixM debug console using the F8 hotkey',
      autoProbeTitle: 'Auto-probe /info.json and /players.json',
      autoProbeDesc: 'Fetch server metadata before launching the client',
      saveSettingsBtn: 'Save settings',
      toastRegion: 'Selected region:',
      toastLanguage: 'Interface language:',
      toastFolder: 'Folder:',
      toastMinOn: 'Minimize on launch enabled',
      toastMinOff: 'Minimize on launch disabled',
      toastHiddenOn: 'Hidden servers are now shown',
      toastHiddenOff: 'Hidden servers are now hidden',
      toastInvalidPath: 'Specify a valid folder path',
      toastPathUpdated: 'Install path updated',
      toastBackupsCleared: 'Temporary files cleared',
      toastCacheCleared: 'Image and Lua cache cleared',
      toastSoundsMuted: 'Interface sounds disabled',
      toastSoundsEnabled: 'Interface sounds enabled',
      toastAclFixed: 'File permissions restored',
      toastDxInstalled: 'DirectX components verified and installed',
      toastStopActiveSession: 'Stop active sixm-client sessions first',
      toastNeedNickname: 'Enter a player nickname',
      toastInvalidPort: 'Port must be between 1 and 65535',
      toastModsSaved: 'Client and modification settings saved',
      toastResetDone: 'Settings reset to defaults',
    },
    news: {
      title: 'Project News',
      subtitle: 'Follow SixMp updates, discover new features, and never miss important community events',
      searchPlaceholder: 'Search',
      searchAria: 'Search news',
      sortAria: 'Sort news',
      filterAria: 'Filter news',
      sortNewest: 'Newest first',
      sortOldest: 'Oldest first',
      sortPopular: 'Most popular',
      filterAll: 'Filters',
      emptyTitle: 'No articles found',
      emptySubtitle: 'Try another search query or reset the selected filter.',
      backToList: 'Go back',
      likeAria: 'Like article',
      openArticleAria: 'Open article',
    },
    mods: {
      title: 'Mods',
      subtitle: 'Modifications that enhance visuals, atmosphere, and gameplay convenience.',
      addLuaBtn: 'Lua 5.4',
      oneClickBtn: 'ONE-CLICK INSTALL',
      oneClickOn: 'One-click install mode enabled',
      oneClickOff: 'One-click install mode disabled',
      searchPlaceholder: 'Search mods',
      searchAria: 'Search mods',
      categoryAria: 'Mod categories',
      categoryAllLabel: 'Categories',
      installedSection: 'Installed',
      installedAria: 'Installed mods',
      emptyInstalledTitle: 'No installed mods',
      emptyInstalledDesc: 'Install modifications from the library below or adjust your filters.',
      librarySection: 'Mods Library',
      libraryAria: 'Mods Library',
      allInstalledDesc: 'All matching mods are already installed.',
      badgeNew: 'New',
      processing: 'PROCESSING...',
      executing: 'WORKING...',
      install: 'INSTALL',
      uninstall: 'REMOVE',
      modAuthor: 'Mod author:',
      copyModLinkAria: 'Copy mod link',
      linkCopied: 'Link copied',
      fullscreenPreviewAria: 'Open fullscreen preview',
      expandImageAria: 'Expand mod preview',
      closePreviewAria: 'Close preview',
      vmActive: 'Active in VM',
      vmEnable: 'Enable in VM',
      vmEnabledToast: 'enabled in VM',
      vmDisabledToast: 'disabled in VM',
      modInstalledToast: 'installed',
      modRemovedToast: 'removed',
      mbUnit: 'MB',
      scriptsUnit: 'scripts',
      addFormTitle: 'Register Local Lua 5.4 Resource',
      resourceNameLabel: 'Resource name',
      authorLabel: 'Author',
      manifestLabel: 'manifest.lua contents (mlua 5.4)',
      verifyAndAddBtn: 'Validate & Add',
      errResourceName: 'Enter a resource name (e.g. my-custom-hud)',
      resourceAddedToast: 'Resource added',
    },
    host: {
      title: 'Dedicated Lobby (Host)',
      subtitle: 'The server runs directly inside the launcher — the host does not need to launch the game. Up to 30 players, lobby stays alive while the launcher is open.',
      sectionAria: 'Host server controls',
      toggleTitle: 'Start server on this PC',
      toggleDesc: 'Windows will ask whether to allow network access for the launcher — allow it.',
      lobbyCodeTitle: 'Lobby Code',
      lobbyCodeDesc: '6 letters and digits. Players enter this alongside the server address.',
      showCodeAria: 'Show lobby code',
      hideCodeAria: 'Hide lobby code',
      copyCodeBtn: 'Copy code',
      newCodeBtn: 'New code',
      howToTitle: 'How to host online: 1. Start the server and copy the code. 2. Forward the port on your router and share your external IP and code with friends. 3. They enter the address in "Server", the code in "Lobby Code", and connect. The first player controls time, weather, and traffic; if they leave, the next player becomes host.',
      activeHostAria: 'Active host status',
      runningHeading: 'sixm-server is running on this PC',
      lobbyCodeInline: 'Lobby code:',
      copyIpBtn: 'Copy IP:port',
      ipCopiedBtn: 'IP copied',
      joinOwnLobbyBtn: 'Join my lobby',
      playerSlotsLabel: 'Player slots',
      worldHostLabel: 'World authority (time / weather)',
      waitingFirstPlayer: 'Waiting for first player',
      portForwardLabel: 'Forwarded port (TCP/UDP)',
      toastCodeCopied: 'Lobby code copied',
      toastIpCopied: 'Address copied',
    },
    directIp: {
      title: 'Direct IP Connect',
      subtitlePrefix: 'Query /info.json and connect to a dedicated sixm-server',
      subtitlePort: 'port',
      profileLabel: 'Profile:',
      inputLabel: 'Server (IP:port) and lobby code (when joining a host)',
      lobbyCodePlaceholder: 'Lobby code',
      lobbyCodeAria: 'Lobby code',
      probeBtn: 'Probe /info.json',
      connectBtn: 'Connect',
      quickNodes: 'Quick nodes:',
      playersLabel: 'Players:',
      engineVersion: 'Engine / Version',
      scripting: 'Scripting',
      resourcesLabel: 'Resources (/info.json)',
      activePlayers: 'Active players (/players.json)',
      historyTitle: 'Connection History',
      clearHistoryBtn: 'Clear history',
      historyEmpty: 'Connection history is empty. Connect to a server to save its address.',
      removeHistoryAria: 'Remove from history',
      errLobbyCode: 'Lobby code must be 6 letters or digits',
      errInvalidAddress: 'Invalid address',
      errProbeFailed: 'Failed to reach local launcher proxy',
      errServerUnavailable: 'Server unavailable',
      historyClearedToast: 'Connection history cleared',
    },
    links: {
      confirmTitle: 'Are you sure you want to open this link?',
      copyLinkAria: 'Copy link',
      linkCopiedToast: 'Link copied',
      goBtn: 'Open',
      cancelBtn: 'Cancel',
      editTitle: 'Edit link',
      sectionLabel: 'Section:',
      urlPlaceholder: 'Enter URL',
      submitEditBtn: 'Save',
      invalidUrl: 'Enter a valid URL',
    },
    launch: {
      checkingFiles: 'Verifying game files',
      probingEndpoints: 'Fetching /info.json and /players.json',
      initMlua: 'Initializing mlua 5.4 and sixm-client',
      connected: 'Connection established',
      pleaseWait: 'Please wait',
      cancelLaunch: 'CANCEL',
      launchAria: 'Launching SixMp',
      launchCancelled: 'Client launch cancelled',
      connectedTo: 'Connected to',
      failedToLaunch: 'Failed to launch sixm-client',
      ipcError: 'Could not connect to',
      bannerLaunched: 'Running sixm-client',
      f8LogsBtn: 'F8 Logs',
      disconnectBtn: 'Disconnect',
      sessionClosed: 'sixm-client session ended',
      minimizedText: 'Launcher minimized to background.',
      minimizedSession: 'Active session:',
      minimizedReady: 'Ready to launch.',
      restoreWindowBtn: 'Restore window',
      closePromptTitle: 'Exit SixMp Launcher?',
      closePromptDesc: 'In web preview the window cannot close natively, so you can minimize to background or return to the server browser.',
      minimizeBgBtn: 'Minimize',
      stayBtn: 'Stay',
      maintenancePrefix: 'Maintenance mode · ',
    },
    f8: {
      dialogAria: 'SixM F8 Console',
      waitingConnection: 'Waiting for connection',
      serverPrefix: 'Server:',
      clearAria: 'Clear console',
      closeAria: 'Close F8 console',
      hintsLabel: 'Hints:',
      inputPlaceholder: 'Enter command (e.g. connect 127.0.0.1:30120)...',
      inputAria: 'F8 Console command',
      executeBtn: 'Run',
    },
    modals: {
      guideTitle: 'Quick Video Guide: Getting Started with SixMp',
      guideAria: 'SixMp Quick Guide',
      closeGuideAria: 'Close video guide',
      playingLabel: 'PLAYING',
      pausedLabel: 'PAUSED',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      goToDirectIpBtn: 'Go to Direct IP',
      closeArticleAria: 'Close article',
      serverInfoAria: 'Server details',
      closeServerAria: 'Close server window',
      onlineLabel: 'Online',
      pingLabel: 'Ping',
      runtimeLabel: 'Runtime',
      activeResourcesLabel: 'Active resources (/info.json)',
      playersOnNodeLabel: 'Players on node (/players.json)',
      probingPlayers: 'Querying /players.json...',
      playersHidden: 'Player list is hidden by node',
    },
    community: {
      forumTitle: 'SixMp Community Forum',
      forumSubtitle: 'Discuss Lua 5.4 resource development, sixm-server configuration, and runtime debugging.',
      createTopicBtn: 'New Topic',
      hideFormBtn: 'Hide Form',
      topicsCount: 'Topics:',
      topicTitleLabel: 'Topic title',
      topicTitlePlaceholder: 'e.g. Question about RegisterNetEvent in mlua 5.4',
      topicCategoryLabel: 'Category',
      topicBodyLabel: 'Question or proposal details',
      topicBodyPlaceholder: 'Describe your task, sixm-server version, and reproduction steps...',
      publishTopicBtn: 'Publish Topic',
      emptyForum: 'No topics in this category yet. Start the first discussion!',
      authorPrefix: 'Author:',
      repliesSuffix: 'replies',
      justNow: 'Just now',
      errEmptyTopic: 'Please fill in both title and body',
      topicPublishedToast: 'Topic published on SixMp Forum',
      discordTitle: 'Discord & Rich Presence',
      discordSubtitle: 'Official developer server and live session status streaming via Discord IPC.',
      rpcEnabled: 'RPC Enabled',
      rpcDisabled: 'RPC Disabled',
      rpcCardAria: 'Discord Rich Presence status',
      rpcCardTitle: 'Discord Rich Presence (discord-ipc-0)',
      rpcCardDesc: 'Updates automatically when clicking PLAY or using connect in the F8 console.',
      showPayload: 'Show SET_ACTIVITY',
      hidePayload: 'Hide SET_ACTIVITY',
      playingLauncher: 'Playing SixMp Launcher',
      sessionTime: 'Session time:',
      syncLabel: 'Synced:',
      collectiveDesc: 'Pull requests for DerpyLeader/SixM, sixm-server setup help, LARP / GIMZZY builds, and SixMp Launcher release announcements.',
      membersCount: '4,820 members',
      onlineNowCount: '640 online now',
      githubRepoBtn: 'GitHub Repository',
      copyInviteBtn: 'Copy Invite',
      inviteCopiedBtn: 'Invite Copied',
      inviteCopiedToast: 'Discord invite link copied',
      rpcOnToast: 'Discord Rich Presence enabled',
      rpcOffToast: 'Discord Rich Presence disabled',
      statusInGame: 'In Game',
      statusDisabled: 'Disabled',
      statusOnline: 'Online',
    },
    store: {
      topupTitle: 'Top Up Balance',
      topupSubtitle: 'Your SixMp wallet balance can be used to support servers and order merch.',
      instantNoFee: 'Instant credit with 0% fee',
      amountLabel: 'Top-up amount (₽)',
      paymentMethodLabel: 'Payment method',
      topupBtn: 'Top Up Balance',
      availableBalance: 'Available balance',
      activeRub: 'ACTIVE · RUB',
      txHistoryTitle: 'Transaction History',
      errAmountRange: 'Specify an amount between 100 and 100,000 ₽',
      topupSuccessToast: 'Balance topped up by',
      merchTitle: 'SixMp Merch Store',
      merchSubtitle: 'Official project gear with direct SixMp wallet checkout.',
      availableLabel: 'Available:',
      orderBtn: 'Order',
      orderSuccessToast: 'Order placed:',
      insufficientFundsToast: 'Insufficient launcher balance',
      purchasePrefix: 'Purchase:',
      amountPlaceholder: 'Enter amount',
      emailPlaceholder: 'Enter your email',
      chooseMethodTitle: 'CHOOSE PAYMENT METHOD',
      pmBank: 'BANK',
      pmEuCards: 'EUROPEAN CARDS',
      pmSteam: 'STEAM SKINS PAY',
      pmUsdtTrc: 'USDT TETHER TRC-20',
      pmUsdtErc: 'USDT TETHER ERC-20',
      pmBitcoin: 'BITCOIN PAY',
      pmEthereum: 'ETHEREUM PAY',
      pmOtherCrypto: 'OTHER CRYPTOCURRENCIES',
      agreeOfferPrefix: 'By continuing, I agree to the',
      agreeOfferLink: 'offer terms',
      agreeActivation:
        'I agree to activate the digital content on my SixMp account, understanding that I waive the right to cancel or request a refund afterward.',
      fillFormCta: 'FILL OUT THE FORM AND CHOOSE A PAYMENT METHOD',
      proceedToPayCta: 'PROCEED TO PAYMENT',
      aboutDonateTitle: 'ABOUT DONATIONS',
      aboutDonateDesc1:
        'With SixMp Coins you can unlock unique vehicles, real estate, businesses, in-game currency, and more. After checkout, SC are credited to your launcher balance automatically.',
      aboutDonateDesc2:
        'If you enter incorrect account details, funds cannot be transferred to the intended account.',
      exchangeRateLabel: 'Exchange rate:',
      offerModalTitle: 'SixMp Offer Terms',
      offerModalBody:
        'SixMp Coins are credited instantly once payment is confirmed. Please double-check your email address and chosen payment method before completing the transaction.',
    },
    wiki: {
      title: 'SixM Wiki & Docs',
      subtitle: 'Reference for manifest.lua, Lua 5.4 (mlua) API, console commands, and runtimes.',
      searchPlaceholder: 'Search documentation...',
      searchAria: 'Search Wiki',
      sectionsHeading: 'Documentation Sections',
      notFound: 'Nothing found for:',
      codeCopiedToast: 'Code snippet copied to clipboard',
    },
    admin: {
      title: 'SixMp Admin Panel',
      rootBadge: 'Root Access Active',
      subtitle: 'Manage servers, mods, news, Wiki articles, balance grants, and Forum / Discord external links.',
      accountBalance: 'Account balance:',
      tabsAria: 'Admin panel sections',
      tabServers: 'Servers',
      tabMods: 'Mods',
      tabNews: 'News',
      tabWiki: 'Wiki',
      tabBalance: 'Balance Grants',
      tabLinks: 'Links & System',
      editServerTitle: 'Edit Server',
      addServerTitle: 'Add Server',
      serverNameLabel: 'Server name',
      serverAddrLabel: 'IP / Domain & port',
      categoryLabel: 'Category',
      runtimeLabel: 'Runtime',
      onlineLabel: 'Online',
      slotsLabel: 'Slots',
      tagXLabel: 'Badge / X',
      statusLabel: 'Server status',
      descLabel: 'Description',
      saveChangesBtn: 'Save Changes',
      addServerBtn: 'Add Server',
      playersShort: 'players',
      createServerHeader: 'Create Server',
      editServerHeader: 'Edit Server Details',
      serverNamePlaceholder: 'Example: Test 1',
      serverAddrPlaceholder: 'Enter server IP/domain and port',
      slotsLimitNote: 'Maximum online players and slots are currently limited to 32',
      createServerBtn: 'Create server',
      deleteWarnTitle: 'Warning',
      deleteWarnQuestion: 'Are you sure you want to do this?',
      deleteWarnSub: 'This action is irreversible and cannot be undone',
      confirmYes: 'Yes',
      confirmNo: 'No',
      serverBootingTitle: 'Starting your new server, please wait!',
      joinServerBtn: 'Join',
      editModTitle: 'Edit Mod',
      addModTitle: 'Add Mod',
      modNameLabel: 'Mod name',
      versionLabel: 'Version',
      cardStyleLabel: 'Card artwork',
      authorLabel: 'Author',
      installedCheck: 'Installed',
      newBadgeCheck: 'New badge',
      saveModBtn: 'Save Mod',
      addModBtn: 'Add Mod',
      installedBadge: 'Installed',
      libraryBadge: 'Library',
      editNewsTitle: 'Edit Article',
      addNewsTitle: 'Add Article',
      newsTitleLabel: 'Article title',
      pubDateLabel: 'Publish date',
      coverLabel: 'Cover image',
      summaryLabel: 'Short summary',
      bodyLabel: 'Article body (separate paragraphs with blank lines)',
      saveNewsBtn: 'Save Article',
      publishNewsBtn: 'Publish Article',
      editWikiTitle: 'Edit Wiki Section',
      addWikiTitle: 'Add Wiki Section',
      wikiTitleLabel: 'Section title',
      wikiSubLabel: 'Subtitle',
      wikiBodyLabel: 'Body text',
      wikiCodeFileLabel: 'Code snippet filename (optional)',
      wikiCodeLabel: 'Code snippet (optional)',
      wikiBulletsLabel: 'Bullet points (one per line)',
      saveWikiBtn: 'Save Wiki Section',
      addWikiBtn: 'Add Wiki Section',
      grantTitle: 'Grant Player Balance',
      grantDesc: 'Funds are credited immediately to the launcher wallet and logged in history.',
      grantNickLabel: 'Recipient nickname',
      grantAmountLabel: 'Grant amount (₽)',
      grantReasonLabel: 'Reason / comment',
      grantBtn: 'Grant Funds',
      exactBalanceLabel: 'Set exact account balance (₽)',
      setExactBtn: 'Set',
      recentTxTitle: 'Recent Transactions & Grants',
      currentBalanceLabel: 'Current wallet:',
      navLinksTitle: 'Launcher Navigation Links',
      navLinksDesc: 'Clicking Forum or Discord in the sidebar opens a confirmation prompt for the URL configured here.',
      bannerSectionTitle: 'Global Announcement & Status',
      bannerTextLabel: 'Announcement banner text',
      showBannerCheck: 'Show announcement banner',
      maintenanceCheck: 'Maintenance mode',
      applyStatusBtn: 'Apply Status',
      quickToolsTitle: 'Quick Admin Tools',
      testToastBtn: 'Test Toast',
      resetContentBtn: 'Reset Default Content',
      auditTitle: 'Admin Audit Log',
      auditCount: 'Entries:',
      auditEmpty: 'Admin actions will appear here after changes are made.',
    },
  },
  de: {
    common: {
      success: 'Erfolgreich',
      error: 'Fehler',
      cancel: 'Abbrechen',
      close: 'Schließen',
      save: 'Speichern',
      reset: 'Zurücksetzen',
      edit: 'Bearbeiten',
      copy: 'Kopieren',
      copied: 'Kopiert',
      delete: 'Löschen',
      back: 'Zurück',
      online: 'Online',
      offline: 'Offline',
      play: 'SPIELEN',
      launching: 'STARTET...',
      open: 'Öffnen',
      all: 'Alle',
    },
    nav: {
      play: 'Spielen',
      directIp: 'Direkt-IP',
      host: 'Host',
      news: 'Neuigkeiten',
      forum: 'Forum',
      discord: 'Discord',
      topup: 'Guthaben',
      merch: 'Merch-Shop',
      wiki: 'Wiki',
      mods: 'Mods',
      admin: 'Admin-Panel',
      settings: 'Einstellungen',
      signInSixMp: 'Mit SixMp ID anmelden',
      mainNavLabel: 'Hauptnavigation',
      closeMenu: 'Menü schließen',
      closeNavPanel: 'Navigationsbereich schließen',
      hostRunningTitle: 'Server läuft',
      sidebarCoverAlt: 'SixMp Launcher Cover',
    },
    titleBar: {
      openNavMenu: 'Navigationsmenü öffnen',
      openF8Title: 'SixM Konsole öffnen (F8)',
      f8Console: 'F8 Konsole',
      minimize: 'Minimieren',
      restore: 'Wiederherstellen',
      maximize: 'Maximieren',
      closeLauncher: 'Launcher schließen',
    },
    splash: {
      loadingInfo: 'Informationen werden geladen',
      loadingInfoAria: 'SixMp Informationen laden',
      checkingUpdates: 'Suche nach Updates',
      updatingLauncher: 'Launcher wird aktualisiert',
      checkingAria: 'SixMp Launcher — Update-Prüfung',
      updatingAria: 'SixMp Launcher — Aktualisierung',
      mbOf: 'von',
      skipToLauncher: 'Zum Launcher',
    },
    auth: {
      subtitle: 'Willkommen im Benutzerbereich. Melden Sie sich an oder erstellen Sie ein Konto.',
      nicknameLabel: 'Spielername (SixMp ID)',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'E-Mail eingeben',
      passwordLabel: 'Passwort',
      passwordPlaceholder: 'Passwort eingeben',
      showPassword: 'Passwort anzeigen',
      hidePassword: 'Passwort verbergen',
      confirmPasswordLabel: 'Passwort bestätigen',
      confirmPasswordPlaceholder: 'Passwort wiederholen',
      rememberMe: 'Angemeldet bleiben',
      publicPc: 'Fremder PC',
      createAccount: 'KONTO ERSTELLEN',
      signIn: 'ANMELDEN',
      alreadyHaveAccount: 'BEREITS EIN KONTO',
      registration: 'REGISTRIERUNG',
      playWithoutId: 'OHNE SIXMP ID SPIELEN',
      forgotPassword: 'Passwort vergessen?',
      recover: 'Wiederherstellen',
      guestBanner: 'SixMp ID wird noch nicht benötigt — als Gast fortfahren',
      langBadge: 'DEUTSCH',
      errEmail: 'Bitte geben Sie eine gültige E-Mail ein',
      errPasswordLen: 'Passwort muss mindestens 4 Zeichen lang sein',
      errNickname: 'Bitte SixMp ID Namen eingeben',
      errPasswordMatch: 'Passwörter stimmen nicht überein',
      accountCreated: 'SixMp ID Konto erstellt',
      welcomeBack: 'Willkommen zurück',
      guestSignedIn: 'Als SixMp Gast angemeldet',
      recoverNeedEmail: 'Bitte zuerst E-Mail eingeben',
      recoverSent: 'Anleitung gesendet an',
    },
    play: {
      sectionAria: 'SixMp Serverauswahl',
      playingNow: 'Aktuell online:',
      recommendedTitle: 'EMPFOHLEN FÜR EINSTEIGER',
      recentTitle: 'ZULETZT GESPIELT',
      chooseServer: 'Server auswählen:',
      portLabel: 'Port: 30120',
      allServers: 'ALLE SERVER',
      filterAll: 'Alle',
      filterFavorites: 'Favoriten',
      filterRp: 'RP',
      filterDev: 'Dev / LARP',
      searchPlaceholder: 'Server, IP oder Runtime suchen (LARP, GIMZZY)...',
      searchAria: 'Server suchen',
      emptyTitle: 'Keine Server gefunden',
      emptySubtitle: 'Filter zurücksetzen oder direkt über Direkt-IP verbinden.',
      showAllServers: 'Alle Server anzeigen',
      quickGuideTitle: 'KURZANLEITUNG',
      watchVideo: 'Video ansehen',
      latestUpdatesTitle: 'NEUESTE UPDATES',
      serverOnlineTitle: 'Server online',
      serverOfflineTitle: 'Server nicht erreichbar',
      statusOnlineAria: 'Status: online',
      statusOfflineAria: 'Status: offline',
      multiplierTitle: 'Multiplikator / Modus',
      addFavoriteAria: 'Zu Favoriten hinzufügen',
      removeFavoriteAria: 'Aus Favoriten entfernen',
      playServerAria: 'Auf Server spielen',
      inspectServerTitle: '/info.json und Spielerliste öffnen',
      promoPosterAlt: 'SixMp Promo — SPIEL MIT UNS',
    },
    settings: {
      dialogAria: 'SixMp Launcher Einstellungen',
      title: 'Einstellungen',
      closeAria: 'Einstellungen schließen',
      navAria: 'Einstellungsbereiche',
      tabGeneral: 'Allgemein',
      tabAdvanced: 'Erweitert',
      tabMods: 'Modifikationen',
      launcherVersion: 'Launcher-Version 0.4.0',
      regionTitle: 'Region',
      regionDesc: 'Verbindungsregion auswählen',
      languageTitle: 'Sprache',
      languageDesc: 'Sprache der Oberfläche und Benachrichtigungen anpassen',
      volumeTitle: 'UI-Lautstärke',
      volumeDesc: 'Lautstärke von UI-Klängen und Hinweisen ändern',
      mpFolderTitle: 'Multiplayer-Ordner',
      mpFolderDesc: 'Ordner mit installierten Dateien und Nutzerdaten öffnen',
      openBtn: 'ÖFFNEN',
      minimizeTitle: 'Launcher nach Spielstart minimieren',
      minimizeDesc: 'Der Launcher wird beim Spielstart automatisch minimiert',
      hiddenServersTitle: 'Versteckte Server anzeigen',
      hiddenServersDesc: 'Ausgeblendete Server in der Hauptliste anzeigen',
      gtaPathPrompt: 'Installationspfad für GTA VI Legacy angeben',
      sixmpPathPrompt: 'Installationspfad für SixMp angeben',
      savePathBtn: 'Pfad speichern',
      gtaLegacyTitle: 'GTA VI Legacy Pfad ändern',
      gtaLegacyDesc: 'Neuen Ordner für die Originalspieldateien festlegen',
      sixmpPathTitle: 'SixMp Installationspfad ändern',
      sixmpPathDesc: 'Client- und Spieldateiverzeichnis ändern',
      changeBtn: 'ÄNDERN',
      clearBackupsTitle: 'Backups und temporäre Dateien löschen',
      clearBackupsDesc: 'Temporäre Daten und alte Launcher-Backups entfernen',
      clearBtn: 'LEEREN',
      clearCacheTitle: 'Bildcache leeren',
      clearCacheDesc: 'Lokalen Cache für Bilder, Symbole und Sounds zurücksetzen',
      muteUiTitle: 'UI-Klänge deaktivieren',
      muteUiDesc: 'Deaktiviert alle Soundeffekte beim Klicken und Tabwechsel',
      fixAclTitle: 'Dateiberechtigungen reparieren',
      fixAclDesc: 'Korrekte Zugriffsrechte für den stabilen Clientbetrieb wiederherstellen',
      fixBtn: 'REPARIEREN',
      verifyFilesTitle: 'Spieldateien überprüfen',
      verifyFilesDesc: 'Vollständige Integritätsprüfung auf beschädigte Dateien starten',
      verifyBtn: 'PRÜFEN',
      reinstallDxTitle: 'DirectX neu installieren',
      reinstallDxDesc: 'Erforderliche DirectX-Komponenten installieren',
      installBtn: 'INSTALLIEREN',
      deleteProjectTitle: 'Projektdateien löschen',
      deleteProjectDesc: 'Speicherplatz durch Entfernen ungenutzter Profildaten freigeben',
      deleteBtn: 'LÖSCHEN',
      nicknameLabel: 'Spielername (SixMp ID)',
      runtimeLabel: 'Standard-Runtime',
      masterUrlLabel: 'Masterlist-URL (sixm-master)',
      defaultPortLabel: 'Standardport',
      cliArgsLabel: 'CLI-Startparameter (sixm-client)',
      discordRpcTitle: 'Discord Rich Presence',
      discordRpcDesc: 'Serverstatus, IP und Sitzungszeit an Discord IPC übertragen',
      f8ConsoleTitle: 'Integrierte F8-Konsole',
      f8ConsoleDesc: 'SixM Debug-Konsole per Taste F8 öffnen',
      autoProbeTitle: 'Auto-Abfrage /info.json und /players.json',
      autoProbeDesc: 'Servermetadaten vor dem Clientstart abrufen',
      saveSettingsBtn: 'Einstellungen speichern',
      toastRegion: 'Gewählte Region:',
      toastLanguage: 'Oberflächensprache:',
      toastFolder: 'Ordner:',
      toastMinOn: 'Minimieren beim Start aktiviert',
      toastMinOff: 'Minimieren beim Start deaktiviert',
      toastHiddenOn: 'Versteckte Server werden angezeigt',
      toastHiddenOff: 'Versteckte Server ausgeblendet',
      toastInvalidPath: 'Gültigen Ordnerpfad angeben',
      toastPathUpdated: 'Installationspfad aktualisiert',
      toastBackupsCleared: 'Temporäre Dateien gelöscht',
      toastCacheCleared: 'Bild- und Lua-Cache geleert',
      toastSoundsMuted: 'UI-Klänge deaktiviert',
      toastSoundsEnabled: 'UI-Klänge aktiviert',
      toastAclFixed: 'Dateiberechtigungen wiederhergestellt',
      toastDxInstalled: 'DirectX-Komponenten geprüft und installiert',
      toastStopActiveSession: 'Bitte zuerst aktive sixm-client Sitzungen beenden',
      toastNeedNickname: 'Spielername erforderlich',
      toastInvalidPort: 'Port muss zwischen 1 und 65535 liegen',
      toastModsSaved: 'Client- und Mod-Einstellungen gespeichert',
      toastResetDone: 'Einstellungen zurückgesetzt',
    },
    news: {
      title: 'Projektneuigkeiten',
      subtitle: 'Verfolgen Sie SixMp-Updates, neue Funktionen und wichtige Community-Events',
      searchPlaceholder: 'Suchen',
      searchAria: 'Neuigkeiten suchen',
      sortAria: 'Neuigkeiten sortieren',
      filterAria: 'Neuigkeiten filtern',
      sortNewest: 'Neueste zuerst',
      sortOldest: 'Älteste zuerst',
      sortPopular: 'Beliebteste',
      filterAll: 'Filter',
      emptyTitle: 'Keine Beiträge gefunden',
      emptySubtitle: 'Ändern Sie die Suche oder setzen Sie den Filter zurück.',
      backToList: 'Zurück',
      likeAria: 'Beitrag liken',
      openArticleAria: 'Beitrag öffnen',
    },
    mods: {
      title: 'Mods',
      subtitle: 'Modifikationen für bessere Grafik, Atmosphäre und Komfort.',
      addLuaBtn: 'Lua 5.4',
      oneClickBtn: 'EIN-KLICK-INSTALLATION',
      oneClickOn: 'Ein-Klick-Installation aktiviert',
      oneClickOff: 'Ein-Klick-Installation deaktiviert',
      searchPlaceholder: 'Mods suchen',
      searchAria: 'Mods suchen',
      categoryAria: 'Mod-Kategorien',
      categoryAllLabel: 'Kategorien',
      installedSection: 'Installiert',
      installedAria: 'Installierte Mods',
      emptyInstalledTitle: 'Keine Mods installiert',
      emptyInstalledDesc: 'Installieren Sie Mods aus der Bibliothek unten.',
      librarySection: 'Mod-Bibliothek',
      libraryAria: 'Mod-Bibliothek',
      allInstalledDesc: 'Alle passenden Mods sind bereits installiert.',
      badgeNew: 'Neu',
      processing: 'VERARBEITUNG...',
      executing: 'AUSFÜHRUNG...',
      install: 'INSTALLIEREN',
      uninstall: 'ENTFERNEN',
      modAuthor: 'Mod-Autor:',
      copyModLinkAria: 'Mod-Link kopieren',
      linkCopied: 'Link kopiert',
      fullscreenPreviewAria: 'Vollbildvorschau öffnen',
      expandImageAria: 'Bild vergrößern',
      closePreviewAria: 'Vorschau schließen',
      vmActive: 'Aktiv in VM',
      vmEnable: 'In VM aktivieren',
      vmEnabledToast: 'in VM aktiviert',
      vmDisabledToast: 'in VM deaktiviert',
      modInstalledToast: 'installiert',
      modRemovedToast: 'entfernt',
      mbUnit: 'MB',
      scriptsUnit: 'Skripte',
      addFormTitle: 'Lokale Lua 5.4 Ressource registrieren',
      resourceNameLabel: 'Ressourcenname',
      authorLabel: 'Autor',
      manifestLabel: 'manifest.lua Inhalt (mlua 5.4)',
      verifyAndAddBtn: 'Prüfen & Hinzufügen',
      errResourceName: 'Ressourcennamen eingeben (z.B. my-custom-hud)',
      resourceAddedToast: 'Ressource hinzugefügt',
    },
    host: {
      title: 'Eigener Server (Host)',
      subtitle: 'Der Server läuft direkt im Launcher — der Host muss das Spiel nicht starten. Bis zu 30 Spieler, Lobby bleibt offen, solange der Launcher läuft.',
      sectionAria: 'Host-Steuerung',
      toggleTitle: 'Server auf diesem PC starten',
      toggleDesc: 'Windows fragt nach Netzwerkzugriff — bitte erlauben.',
      lobbyCodeTitle: 'Lobby-Code',
      lobbyCodeDesc: '6 Zeichen. Wird zusammen mit der Serveradresse eingegeben.',
      showCodeAria: 'Lobby-Code anzeigen',
      hideCodeAria: 'Lobby-Code verbergen',
      copyCodeBtn: 'Code kopieren',
      newCodeBtn: 'Neuer Code',
      howToTitle: 'Online starten: 1. Server starten und Code kopieren. 2. Port im Router freigeben und IP + Code teilen. 3. Freunde geben Adresse und Code ein. Der erste Spieler steuert Zeit und Wetter.',
      activeHostAria: 'Aktiver Host-Status',
      runningHeading: 'sixm-server läuft auf diesem PC',
      lobbyCodeInline: 'Lobby-Code:',
      copyIpBtn: 'IP:Port kopieren',
      ipCopiedBtn: 'IP kopiert',
      joinOwnLobbyBtn: 'Eigener Lobby beitreten',
      playerSlotsLabel: 'Spieler-Slots',
      worldHostLabel: 'Welt-Host (Zeit / Wetter)',
      waitingFirstPlayer: 'Warte auf ersten Spieler',
      portForwardLabel: 'Portweiterleitung (TCP/UDP)',
      toastCodeCopied: 'Lobby-Code kopiert',
      toastIpCopied: 'Adresse kopiert',
    },
    directIp: {
      title: 'Direkte IP-Verbindung',
      subtitlePrefix: '/info.json abfragen und mit dediziertem sixm-server verbinden',
      subtitlePort: 'Port',
      profileLabel: 'Profil:',
      inputLabel: 'Server (IP:Port) und Lobby-Code',
      lobbyCodePlaceholder: 'Lobby-Code',
      lobbyCodeAria: 'Lobby-Code',
      probeBtn: '/info.json abfragen',
      connectBtn: 'Verbinden',
      quickNodes: 'Schnellzugriff:',
      playersLabel: 'Spieler:',
      engineVersion: 'Engine / Version',
      scripting: 'Skripting',
      resourcesLabel: 'Ressourcen (/info.json)',
      activePlayers: 'Aktive Spieler (/players.json)',
      historyTitle: 'Verbindungsverlauf',
      clearHistoryBtn: 'Verlauf löschen',
      historyEmpty: 'Verlauf ist leer. Verbinden Sie sich mit einem Server.',
      removeHistoryAria: 'Aus Verlauf entfernen',
      errLobbyCode: 'Lobby-Code muss 6 Zeichen haben',
      errInvalidAddress: 'Ungültige Adresse',
      errProbeFailed: 'Lokaler Launcher-Proxy nicht erreichbar',
      errServerUnavailable: 'Server nicht erreichbar',
      historyClearedToast: 'Verlauf gelöscht',
    },
    links: {
      confirmTitle: 'Möchten Sie diesen Link wirklich öffnen?',
      copyLinkAria: 'Link kopieren',
      linkCopiedToast: 'Link kopiert',
      goBtn: 'Öffnen',
      cancelBtn: 'Abbrechen',
      editTitle: 'Link bearbeiten',
      sectionLabel: 'Bereich:',
      urlPlaceholder: 'Link eingeben',
      submitEditBtn: 'Speichern',
      invalidUrl: 'Gültigen Link eingeben',
    },
    launch: {
      checkingFiles: 'Dateien werden geprüft',
      probingEndpoints: '/info.json & /players.json abrufen',
      initMlua: 'mlua 5.4 und sixm-client werden initialisiert',
      connected: 'Verbindung hergestellt',
      pleaseWait: 'Bitte warten',
      cancelLaunch: 'ABBRECHEN',
      launchAria: 'SixMp wird gestartet',
      launchCancelled: 'Clientstart abgebrochen',
      connectedTo: 'Verbunden mit',
      failedToLaunch: 'sixm-client konnte nicht gestartet werden',
      ipcError: 'Verbindung fehlgeschlagen zu',
      bannerLaunched: 'sixm-client aktiv',
      f8LogsBtn: 'F8 Logs',
      disconnectBtn: 'Trennen',
      sessionClosed: 'sixm-client Sitzung beendet',
      minimizedText: 'Launcher in den Hintergrund minimiert.',
      minimizedSession: 'Aktive Sitzung:',
      minimizedReady: 'Bereit zum Start.',
      restoreWindowBtn: 'Fenster wiederherstellen',
      closePromptTitle: 'SixMp beenden?',
      closePromptDesc: 'In der Web-Vorschau kann das Fenster nicht nativ geschlossen werden, aber Sie können es minimieren.',
      minimizeBgBtn: 'Minimieren',
      stayBtn: 'Bleiben',
      maintenancePrefix: 'Wartungsmodus · ',
    },
    f8: {
      dialogAria: 'SixM F8 Konsole',
      waitingConnection: 'Warte auf Verbindung',
      serverPrefix: 'Server:',
      clearAria: 'Konsole leeren',
      closeAria: 'F8 Konsole schließen',
      hintsLabel: 'Befehle:',
      inputPlaceholder: 'Befehl eingeben (z.B. connect 127.0.0.1:30120)...',
      inputAria: 'F8 Konsolenbefehl',
      executeBtn: 'Ausführen',
    },
    modals: {
      guideTitle: 'Kurze Video-Anleitung: Einstieg in SixMp',
      guideAria: 'SixMp Kurzanleitung',
      closeGuideAria: 'Anleitung schließen',
      playingLabel: 'WIEDERGABE',
      pausedLabel: 'PAUSE',
      pauseBtn: 'Pause',
      resumeBtn: 'Fortsetzen',
      goToDirectIpBtn: 'Zu Direkt-IP',
      closeArticleAria: 'Artikel schließen',
      serverInfoAria: 'Serverdetails',
      closeServerAria: 'Serverfenster schließen',
      onlineLabel: 'Online',
      pingLabel: 'Ping',
      runtimeLabel: 'Runtime',
      activeResourcesLabel: 'Aktive Ressourcen (/info.json)',
      playersOnNodeLabel: 'Spieler auf Node (/players.json)',
      probingPlayers: '/players.json wird abgefragt...',
      playersHidden: 'Spielerliste verborgen',
    },
    community: {
      forumTitle: 'SixMp Community-Forum',
      forumSubtitle: 'Diskussionen über Lua 5.4 Ressourcen, sixm-server und Runtimes.',
      createTopicBtn: 'Neues Thema',
      hideFormBtn: 'Formular ausblenden',
      topicsCount: 'Themen:',
      topicTitleLabel: 'Thementitel',
      topicTitlePlaceholder: 'z.B. Frage zu RegisterNetEvent in mlua 5.4',
      topicCategoryLabel: 'Kategorie',
      topicBodyLabel: 'Beschreibung',
      topicBodyPlaceholder: 'Beschreiben Sie Ihr Anliegen...',
      publishTopicBtn: 'Veröffentlichen',
      emptyForum: 'Noch keine Themen in dieser Kategorie.',
      authorPrefix: 'Autor:',
      repliesSuffix: 'Antworten',
      justNow: 'Gerade eben',
      errEmptyTopic: 'Titel und Text ausfüllen',
      topicPublishedToast: 'Thema im Forum veröffentlicht',
      discordTitle: 'Discord & Rich Presence',
      discordSubtitle: 'Offizieller Entwickler-Server und Live-Sitzungsstatus via Discord IPC.',
      rpcEnabled: 'RPC Aktiv',
      rpcDisabled: 'RPC Inaktiv',
      rpcCardAria: 'Discord Rich Presence Status',
      rpcCardTitle: 'Discord Rich Presence (discord-ipc-0)',
      rpcCardDesc: 'Aktualisiert sich automatisch beim Klick auf SPIELEN oder F8 connect.',
      showPayload: 'SET_ACTIVITY zeigen',
      hidePayload: 'SET_ACTIVITY verbergen',
      playingLauncher: 'Spielt SixMp Launcher',
      sessionTime: 'Sitzungszeit:',
      syncLabel: 'Sync:',
      collectiveDesc: 'Pull Requests für DerpyLeader/SixM, sixm-server Hilfe, LARP / GIMZZY Builds und Releases.',
      membersCount: '4.820 Mitglieder',
      onlineNowCount: '640 online',
      githubRepoBtn: 'GitHub Repository',
      copyInviteBtn: 'Einladung kopieren',
      inviteCopiedBtn: 'Link kopiert',
      inviteCopiedToast: 'Discord-Einladung kopiert',
      rpcOnToast: 'Discord Rich Presence aktiviert',
      rpcOffToast: 'Discord Rich Presence deaktiviert',
      statusInGame: 'Im Spiel',
      statusDisabled: 'Deaktiviert',
      statusOnline: 'Online',
    },
    store: {
      topupTitle: 'Guthaben aufladen',
      topupSubtitle: 'Das SixMp-Guthaben dient zur Serverunterstützung und für Merch.',
      instantNoFee: 'Sofortige Gutschrift ohne Gebühr',
      amountLabel: 'Betrag (₽)',
      paymentMethodLabel: 'Zahlungsart',
      topupBtn: 'Aufladen',
      availableBalance: 'Verfügbares Guthaben',
      activeRub: 'ACTIVE · RUB',
      txHistoryTitle: 'Verlauf',
      errAmountRange: 'Betrag zwischen 100 und 100.000 ₽ angeben',
      topupSuccessToast: 'Guthaben aufgeladen um',
      merchTitle: 'SixMp Merch-Shop',
      merchSubtitle: 'Offizielle Artikel mit Zahlung über das Launcher-Guthaben.',
      availableLabel: 'Verfügbar:',
      orderBtn: 'Bestellen',
      orderSuccessToast: 'Bestellung aufgegeben:',
      insufficientFundsToast: 'Nicht genügend Guthaben',
      purchasePrefix: 'Kauf:',
      amountPlaceholder: 'Betrag eingeben',
      emailPlaceholder: 'E-Mail eingeben',
      chooseMethodTitle: 'ZAHLUNGSMETHODE WÄHLEN',
      pmBank: 'BANK',
      pmEuCards: 'EUROPÄISCHE KARTEN',
      pmSteam: 'STEAM-SKINS',
      pmUsdtTrc: 'USDT TETHER TRC-20',
      pmUsdtErc: 'USDT TETHER ERC-20',
      pmBitcoin: 'BITCOIN',
      pmEthereum: 'ETHEREUM',
      pmOtherCrypto: 'WEITERE KRYPTOS',
      agreeOfferPrefix: 'Ich stimme den',
      agreeOfferLink: 'Nutzungsbedingungen zu',
      agreeActivation:
        'Ich stimme der Aktivierung der Inhalte auf meinem SixMp-Konto zu und verzichte anschließend auf Widerruf oder Rückerstattung.',
      fillFormCta: 'FORMULAR AUSFÜLLEN UND ZAHLUNGSART WÄHLEN',
      proceedToPayCta: 'ZUR ZAHLUNG',
      aboutDonateTitle: 'ÜBER SPENDEN',
      aboutDonateDesc1:
        'Mit SixMp Coins erhalten Sie exklusive Fahrzeuge, Immobilien, Geschäfte, Spielwährung und mehr. Nach der Zahlung werden SC automatisch gutgeschrieben.',
      aboutDonateDesc2:
        'Bei fehlerhaften Angaben erfolgt keine Gutschrift auf das gewünschte Konto.',
      exchangeRateLabel: 'Wechselkurs:',
      offerModalTitle: 'SixMp Nutzungsbedingungen',
      offerModalBody:
        'SixMp Coins werden sofort nach Zahlungsbestätigung gutgeschrieben. Bitte prüfen Sie Ihre E-Mail-Adresse und Zahlungsmethode vor dem Abschluss.',
    },
    wiki: {
      title: 'SixM Wiki & Dokumentation',
      subtitle: 'Referenz für manifest.lua, Lua 5.4 (mlua) API, Konsolenbefehle und Runtimes.',
      searchPlaceholder: 'Dokumentation durchsuchen...',
      searchAria: 'Wiki durchsuchen',
      sectionsHeading: 'Handbuchbereiche',
      notFound: 'Keine Treffer für:',
      codeCopiedToast: 'Code in Zwischenablage kopiert',
    },
    admin: {
      title: 'SixMp Admin-Panel',
      rootBadge: 'Root-Zugriff aktiv',
      subtitle: 'Server, Mods, News, Wiki, Guthabenvergabe und Forum/Discord-Links verwalten.',
      accountBalance: 'Guthaben:',
      tabsAria: 'Admin-Bereiche',
      tabServers: 'Server',
      tabMods: 'Mods',
      tabNews: 'News',
      tabWiki: 'Wiki',
      tabBalance: 'Guthaben',
      tabLinks: 'Links & System',
      editServerTitle: 'Server bearbeiten',
      addServerTitle: 'Server hinzufügen',
      serverNameLabel: 'Servername',
      serverAddrLabel: 'IP / Domain & Port',
      categoryLabel: 'Kategorie',
      runtimeLabel: 'Runtime',
      onlineLabel: 'Online',
      slotsLabel: 'Slots',
      tagXLabel: 'Label / X',
      statusLabel: 'Serverstatus',
      descLabel: 'Beschreibung',
      saveChangesBtn: 'Speichern',
      addServerBtn: 'Hinzufügen',
      playersShort: 'Spieler',
      createServerHeader: 'Server erstellen',
      editServerHeader: 'Serverdaten bearbeiten',
      serverNamePlaceholder: 'Beispiel: Test 1',
      serverAddrPlaceholder: 'Server-IP/Domain und Port eingeben',
      slotsLimitNote: 'Maximale Spielerzahl und Slots sind derzeit auf 32 begrenzt',
      createServerBtn: 'Server erstellen',
      deleteWarnTitle: 'Warnung',
      deleteWarnQuestion: 'Möchten Sie das wirklich tun?',
      deleteWarnSub: 'Diese Aktion ist unwiderruflich und kann nicht rückgängig gemacht werden',
      confirmYes: 'Ja',
      confirmNo: 'Nein',
      serverBootingTitle: 'Neuer Server wird gestartet, bitte warten!',
      joinServerBtn: 'Beitreten',
      editModTitle: 'Mod bearbeiten',
      addModTitle: 'Mod hinzufügen',
      modNameLabel: 'Mod-Name',
      versionLabel: 'Version',
      cardStyleLabel: 'Kartenstil',
      authorLabel: 'Autor',
      installedCheck: 'Installiert',
      newBadgeCheck: 'Neu-Badge',
      saveModBtn: 'Mod speichern',
      addModBtn: 'Mod hinzufügen',
      installedBadge: 'Installiert',
      libraryBadge: 'Bibliothek',
      editNewsTitle: 'Beitrag bearbeiten',
      addNewsTitle: 'Beitrag hinzufügen',
      newsTitleLabel: 'Titel',
      pubDateLabel: 'Datum',
      coverLabel: 'Titelbild',
      summaryLabel: 'Kurzfassung',
      bodyLabel: 'Artikeltext',
      saveNewsBtn: 'Speichern',
      publishNewsBtn: 'Veröffentlichen',
      editWikiTitle: 'Wiki-Eintrag bearbeiten',
      addWikiTitle: 'Wiki-Eintrag hinzufügen',
      wikiTitleLabel: 'Titel',
      wikiSubLabel: 'Untertitel',
      wikiBodyLabel: 'Text',
      wikiCodeFileLabel: 'Dateiname (optional)',
      wikiCodeLabel: 'Codebeispiel (optional)',
      wikiBulletsLabel: 'Stichpunkte (je Zeile)',
      saveWikiBtn: 'Speichern',
      addWikiBtn: 'Hinzufügen',
      grantTitle: 'Guthaben gutschreiben',
      grantDesc: 'Betrag wird sofort dem Konto gutgeschrieben.',
      grantNickLabel: 'Empfänger',
      grantAmountLabel: 'Betrag (₽)',
      grantReasonLabel: 'Grund',
      grantBtn: 'Guthaben vergeben',
      exactBalanceLabel: 'Genauen Kontostand setzen (₽)',
      setExactBtn: 'Setzen',
      recentTxTitle: 'Letzte Transaktionen',
      currentBalanceLabel: 'Aktuell:',
      navLinksTitle: 'Launcher-Navigationslinks',
      navLinksDesc: 'Klick auf Forum oder Discord öffnet die Bestätigung für diese URL.',
      bannerSectionTitle: 'Globale Ankündigung & Status',
      bannerTextLabel: 'Bannertext',
      showBannerCheck: 'Banner anzeigen',
      maintenanceCheck: 'Wartungsmodus',
      applyStatusBtn: 'Anwenden',
      quickToolsTitle: 'Schnellwerkzeuge',
      testToastBtn: 'Test-Meldung',
      resetContentBtn: 'Standardinhalt wiederherstellen',
      auditTitle: 'Admin-Protokoll',
      auditCount: 'Einträge:',
      auditEmpty: 'Admin-Aktionen erscheinen hier.',
    },
  },
};

export function translateNewsTag(locale: AppLocale, tag: 'Обновления' | 'Важное' | 'SixM Core'): string {
  if (tag === 'Обновления') return pickText(locale, 'Обновления', 'Updates', 'Updates');
  if (tag === 'Важное') return pickText(locale, 'Важное', 'Important', 'Wichtig');
  return 'SixM Core';
}

export function translateModCategory(
  locale: AppLocale,
  cat: 'Все' | 'Графика' | 'Звуки' | 'HUD и UI' | 'Lua 5.4'
): string {
  switch (cat) {
    case 'Все':
      return pickText(locale, 'Все', 'All', 'Alle');
    case 'Графика':
      return pickText(locale, 'Графика', 'Graphics', 'Grafik');
    case 'Звуки':
      return pickText(locale, 'Звуки', 'Audio', 'Audio');
    case 'HUD и UI':
      return 'HUD & UI';
    case 'Lua 5.4':
      return 'Lua 5.4';
  }
}

export function translateRegionLabel(locale: AppLocale, regionValue: string): string {
  switch (regionValue) {
    case 'СНГ':
      return pickText(locale, 'СНГ', 'CIS', 'GUS');
    case 'Европа (EU)':
      return pickText(locale, 'Европа (EU)', 'Europe (EU)', 'Europa (EU)');
    case 'Северная Америка (NA)':
      return pickText(locale, 'Северная Америка (NA)', 'North America (NA)', 'Nordamerika (NA)');
    case 'Азия (AS)':
      return pickText(locale, 'Азия (AS)', 'Asia (AS)', 'Asien (AS)');
    default:
      return regionValue;
  }
}

export function translateForumCategory(locale: AppLocale, cat: string): string {
  switch (cat) {
    case 'Все':
      return pickText(locale, 'Все', 'All', 'Alle');
    case 'Разработка Lua 5.4':
      return pickText(locale, 'Разработка Lua 5.4', 'Lua 5.4 Dev', 'Lua 5.4 Entw.');
    case 'Серверная часть':
      return pickText(locale, 'Серверная часть', 'Server Side', 'Serverseite');
    case 'Рантаймы':
      return pickText(locale, 'Рантаймы', 'Runtimes', 'Runtimes');
    case 'Общение':
      return pickText(locale, 'Общение', 'General', 'Allgemein');
    default:
      return cat;
  }
}

export function translateTxStatus(locale: AppLocale, status: string): string {
  if (status === 'Выполнено') {
    return pickText(locale, 'Выполнено', 'Completed', 'Abgeschlossen');
  }
  return status;
}

export function translatePaymentMethod(locale: AppLocale, method: string): string {
  if (method === 'СБП (Мгновенно)') {
    return pickText(locale, 'СБП (Мгновенно)', 'FPS (Instant)', 'Sofortüberweisung');
  }
  if (method === 'Банковская карта МИР') {
    return pickText(locale, 'Банковская карта МИР', 'Bank Card', 'Bankkarte');
  }
  if (method === 'Крипто-шлюз USDT') {
    return pickText(locale, 'Крипто-шлюз USDT', 'USDT Crypto Gateway', 'USDT Krypto-Gateway');
  }
  return method;
}
