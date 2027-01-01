const resource = GetCurrentResourceName();
let ready = false;
let requested = false;
let settings;

function requestSettings() {
  if (!ready || requested) return;
  requested = true;
  SendNuiMessage(JSON.stringify({ action: 'kuzzlePending' }));
  exports.core.TriggerServerEvent('TMC:GetKuzzleConfig', resource);
}

function sendSettings() {
  SendNuiMessage(JSON.stringify({ action: 'kuzzleSetup', settings }));
}

on('tmc-core:player:ready', requestSettings);

onNet(resource + ':client:auth', data => {
  if (Number(global.source) !== 65535 || !requested || !data) return;
  settings = {
    host: data.Host,
    port: Number(data.Port),
    ssl: data.Ssl,
    index: data.Index,
    key: data.ApiKey
  };
  sendSettings();
});

RegisterNuiCallbackType('kuzzleReady');
on('__cfx_nui:kuzzleReady', (_, reply) => {
  try {
    const config = JSON.parse(LoadResourceFile(resource, 'html/config.json'));
    if (config?.kuzzle !== true || GetResourceState('core') !== 'started') return reply(false);
    ready = true;
    if (settings) sendSettings();
    else if (exports.core.getCoreObject().Functions.IsPlayerLoaded()) requestSettings();
    else SendNuiMessage(JSON.stringify({ action: 'kuzzleWaiting' }));
    reply(true);
  } catch {
    reply(false);
  }
});
