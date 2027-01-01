const resource = GetCurrentResourceName();

function register() {
  try {
    const config = JSON.parse(LoadResourceFile(resource, 'html/config.json'));
    if (config?.kuzzle !== true) return;
    if (GetResourceState('core') !== 'started') {
      console.warn('Start core before ' + resource + ' to use Kuzzle.');
      return;
    }
    exports.core.RegisterKuzzleResource();
  } catch {
    console.warn('Could not register ' + resource + ' with core. Check html/config.json and core.');
  }
}

on('onResourceStart', name => {
  if (name === resource || name === 'core') register();
});
