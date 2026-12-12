// The native YouTube player lives in MAIN. Read its song-relative clock, not
// the shared media element's clock, which can still belong to the last song.
(() => {
  function inspect(media) {
    if (!(media instanceof HTMLMediaElement) || media.readyState < 2 || media.ended || media.seeking) return;
    const player = media.closest('#movie_player');
    if (!player || player.classList.contains('ad-showing') || ![1, 2].includes(player.getPlayerState?.())) return;
    const id = player.getVideoData?.()?.video_id;
    const time = player.getCurrentTime?.();
    const duration = player.getDuration?.();
    if (/^[A-Za-z0-9_-]{11}$/.test(id || '') && Number.isFinite(duration) && duration > 0
      && Number.isFinite(time) && time >= 0 && time < duration) return { player, id, time, duration };
  }
  document.addEventListener('ytplay:read-clock', event => {
    try {
      const state = inspect(event.target);
      if (state) {
        const { id, time, duration } = state;
        event.target.setAttribute('data-ytplay-clock', JSON.stringify({ id, time, duration }));
      }
    } catch (_) { /* The player can disappear during navigation. */ }
  }, true);
  document.addEventListener('ytplay:seek-line', event => {
    try {
      const { id, time } = JSON.parse(event.detail);
      const state = inspect(event.target);
      // Never clamp an out-of-range timestamp to the last frame. Recheck the
      // actual player at the point of use; never load a track or start playback.
      if (state && id === state.id && Number.isFinite(time) && time >= 0 && time < state.duration) {
        state.player.seekTo?.(time, true);
      }
    } catch (_) { /* Missing player API: no seek is safer than a guessed one. */ }
  }, true);
})();
