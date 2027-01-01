---@class ScratchpadNote
---@field title string
---@field text string

---@class ScratchpadResult : ScratchpadNote
---@field session integer

---@class NoticeSettings
---@field title string
---@field message string
---@field position 'top'|'bottom'
---@field align 'left'|'center'|'right'
---@field size integer
---@field seconds integer
---@field persistent boolean
---@field dismissible boolean

---@class NoticeResult : NoticeSettings
---@field session integer

---@alias NuiReply fun(accepted: boolean)

local resource = GetCurrentResourceName()
local ready = false
local session = 0

---@type ScratchpadNote|'timer'|'controls'|nil
local active

---@type integer?
local running

---@type fun()
local function display()
    if not ready or not active then
        return
    end

    if type(active) == 'string' then
        SendNUIMessage({ action = active, session = session })
    else
        SendNUIMessage({ action = 'edit', session = session, title = active.title, text = active.text })
    end
    SetNuiFocus(true, true)
end

---@param note? ScratchpadNote
---@return boolean opened
local function open(note)
    if active then
        return false
    end
    if note ~= nil and (type(note) ~= 'table' or type(note.title) ~= 'string' or type(note.text) ~= 'string') then
        return false
    end

    session = session + 1
    active = note or { title = '', text = '' }
    display()
    return true
end

---@return boolean opened
local function openControls()
    if active then
        return false
    end

    session = session + 1
    active = 'controls'
    display()
    return true
end

---@return boolean opened
local function openTimer()
    if active or running then
        return false
    end

    session = session + 1
    active = 'timer'
    display()
    return true
end

---@type fun()
local function stopTimer()
    if running then
        SendNUIMessage({ action = 'stopTimer', session = running })
        running = nil
    end
end

---@param result? ScratchpadNote|NoticeResult
local function finish(result)
    if not active then
        return
    end

    local panel = active
    active = nil
    SetNuiFocus(false, false)
    SendNUIMessage({ action = 'hide', session = session })
    if panel == 'controls' then
        TriggerEvent(resource .. ':controlsClosed', result)
    elseif type(panel) == 'table' then
        TriggerEvent(resource .. ':closed', result)
    end
end

---@type fun()
local function close()
    finish()
end

exports('Open', open)
exports('Close', close)
exports('OpenTimer', openTimer)
exports('OpenControls', openControls)
exports('StopTimer', stopTimer)

RegisterNUICallback('ready',
    ---@param data table
    ---@param reply NuiReply
    function(data, reply)
        ready = true
        reply(true)
        display()
    end
)

RegisterNUICallback('dismiss',
    ---@param data { session: integer }
    ---@param reply NuiReply
    function(data, reply)
        if not active or data.session ~= session then
            reply(false)
            return
        end

        reply(true)
        close()
    end
)

RegisterNUICallback('save',
    ---@param data ScratchpadResult
    ---@param reply NuiReply
    function(data, reply)
        if type(active) ~= 'table' or data.session ~= session or type(data.title) ~= 'string' or type(data.text) ~= 'string' then
            reply(false)
            return
        end

        local cleared = data.text == '' and active.text:find('%S') ~= nil
        if (not cleared and not data.text:find('%S')) or #data.title > 320 or #data.text > 32000 then
            reply(false)
            return
        end

        reply(true)
        finish({ title = data.title, text = data.text })
    end
)

RegisterNUICallback('saveNotice',
    ---@param data NoticeResult
    ---@param reply NuiReply
    function(data, reply)
        if active ~= 'controls' or data.session ~= session
            or type(data.title) ~= 'string' or #data.title > 256
            or type(data.message) ~= 'string' or #data.message > 960 or not data.message:find('%S')
            or (data.position ~= 'top' and data.position ~= 'bottom')
            or (data.align ~= 'left' and data.align ~= 'center' and data.align ~= 'right')
            or (data.size ~= 12 and data.size ~= 14 and data.size ~= 18)
            or type(data.seconds) ~= 'number' or data.seconds % 1 ~= 0 or data.seconds < 1 or data.seconds > 30
            or type(data.persistent) ~= 'boolean' or type(data.dismissible) ~= 'boolean'
            or (data.persistent and not data.dismissible) then
            reply(false)
            return
        end

        reply(true)
        finish(data)
    end
)

RegisterNUICallback('start',
    ---@param data { session: integer, label: string, duration: integer }
    ---@param reply NuiReply
    function(data, reply)
        local seconds = data.duration
        if active ~= 'timer' or data.session ~= session or type(data.label) ~= 'string' or #data.label > 160
            or type(seconds) ~= 'number' or seconds % 1 ~= 0 or seconds < 1 or seconds > 3599 then
            reply(false)
            return
        end

        local id = session
        running = id
        reply(true)
        finish()
        SendNUIMessage({ action = 'countdown', session = id, label = data.label, duration = seconds })
        SetTimeout(seconds * 1000,
            ---@type fun()
            function()
                if running ~= id then
                    return
                end
                stopTimer()
                TriggerEvent(resource .. ':timerFinished', data.label)
            end
        )
    end
)

AddEventHandler('onClientResourceStop',
    ---@param stopped string
    function(stopped)
        if stopped == resource and active then
            active = nil
            SetNuiFocus(false, false)
        end
    end
)
