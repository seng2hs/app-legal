(function () {
  const NAMESPACE = 'urn:x-cast:com.seng2hs.chalkboard';
  const board = document.getElementById('board');
  const status = document.getElementById('status');

  function showFrame(url) {
    if (!url) return;
    const bust = url.indexOf('?') >= 0 ? '&' : '?';
    board.src = url + bust + 'r=' + Date.now();
    board.style.display = 'block';
    status.style.display = 'none';
  }

  const context = cast.framework.CastReceiverContext.getInstance();
  const playerManager = context.getPlayerManager();

  playerManager.setMessageInterceptor(
    cast.framework.messages.MessageType.LOAD,
    (loadRequestData) => {
      try {
        const media = loadRequestData.media || {};
        const url = media.contentUrl || media.contentId;
        const custom = media.customData || {};
        showFrame(custom.url || url);
      } catch (e) {
        // Fall through to default handling if needed.
      }
      // Still acknowledge load so the sender session stays healthy.
      return loadRequestData;
    }
  );

  context.addCustomMessageListener(NAMESPACE, (event) => {
    const data = event.data || {};
    if (data.type === 'reload' || data.type === 'board_frame') {
      showFrame(data.url);
    }
  });

  const options = new cast.framework.CastReceiverOptions();
  options.customNamespaces = Object.assign({}, options.customNamespaces, {
    [NAMESPACE]: cast.framework.system.MessageType.JSON,
  });
  // Image-only board cast — disable idle timeout while teaching.
  options.maxInactivity = 3600;

  context.start(options);
})();
