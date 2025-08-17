import GObject from 'gi://GObject';
import GLib from 'gi://GLib';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {Extension, gettext as _} from 'resource:///org/gnome/shell/extensions/extension.js';
import {QuickToggle, SystemIndicator} from 'resource:///org/gnome/shell/ui/quickSettings.js';

const OpenVpnToggle = GObject.registerClass(
class OpenVpnToggle extends QuickToggle {
    constructor() {
        super({
            title: _('OpenVPN'),
            iconName: 'network-vpn-symbolic',
            toggleMode: true,
        });

        this.connect('notify::checked', () => {
            if (this.checked) {
                GLib.spawn_command_line_async('sudo /usr/bin/systemctl start custom_openvpn.service');
            } else {
                GLib.spawn_command_line_async('sudo /usr/bin/systemctl stop custom_openvpn.service');
            }
        });
    }
});

const OpenVpnIndicator = GObject.registerClass(
class OpenVpnIndicator extends SystemIndicator {
    constructor() {
        super();

        this._indicator = this._addIndicator();
        this._indicator.iconName = 'network-vpn-symbolic';

        const toggle = new OpenVpnToggle();
        toggle.bind_property('checked',
            this._indicator, 'visible',
            GObject.BindingFlags.SYNC_CREATE);
        this.quickSettingsItems.push(toggle);
    }
});

export default class OpenVpnExtension extends Extension {
    enable() {
        this._indicator = new OpenVpnIndicator();
        Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);
    }

    disable() {
        this._indicator.quickSettingsItems.forEach(item => item.destroy());
        this._indicator.destroy();
    }
}
