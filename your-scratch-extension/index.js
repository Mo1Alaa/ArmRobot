// Filename: your-scratch-extension/index.js

const BlockType = require('../../extension-support/block-type');
const ArgumentType = require('../../extension-support/argument-type');
const log = require('../../util/log');

class MeArmController {
    constructor(runtime) {
        this.runtime = runtime;
        this.peripheral = null;
    }

    getInfo() {
        return {
            id: 'meArm',
            name: 'MeArm Controller', // Change this to the name you want
            color1: '#0FBD8C',
            color2: '#0DA57A',
            
            blocks: [
                {
                    opcode: 'connect',
                    blockType: BlockType.COMMAND,
                    text: 'Connect to MeArm'
                },
                '---',
                {
                    opcode: 'moveLinearly',
                    blockType: BlockType.COMMAND,
                    text: 'Move Linearly to X:[X] Y:[Y] Z:[Z] at speed:[F]',
                    arguments: {
                        X: { type: ArgumentType.NUMBER, defaultValue: 100 },
                        Y: { type: ArgumentType.NUMBER, defaultValue: 0 },
                        Z: { type: ArgumentType.NUMBER, defaultValue: 100 },
                        F: { type: ArgumentType.NUMBER, defaultValue: 900 }
                    }
                },
                {
                    opcode: 'setGripper',
                    blockType: BlockType.COMMAND,
                    text: 'Set Gripper to angle [ANGLE]',
                    arguments: {
                        ANGLE: { type: ArgumentType.ANGLE, defaultValue: 90 }
                    }
                },
                {
                    opcode: 'openGripper',
                    blockType: BlockType.COMMAND,
                    text: 'Open Gripper'
                },
                {
                    opcode: 'closeGripper',./3-run-private.sh
                    blockType: BlockType.COMMAND,
                    text: 'Close Gripper'
                },
                {
                    opcode: 'wait',
                    blockType: BlockType.COMMAND,
                    text: 'Wait for [SECONDS] seconds',
                    arguments: {
                        SECONDS: { type: ArgumentType.NUMBER, defaultValue: 1 }
                    }
                }
            ]
        };
    }

    connect() {
        if (this.peripheral) return;
        this.runtime.getPeripheralManager().connect('meArm', 0, null)
            .then(p => {
                this.peripheral = p;
                log.log('MeArm connected!');
            });
    }

    sendCommand(command) {
        if (!this.peripheral) {
            log.warn('MeArm not connected.');
            return;
        }
        const data = command + '\n';
        const buffer = new TextEncoder().encode(data);
        return this.peripheral.write(buffer);
    }

    moveLinearly({ X, Y, Z, F }) {
        const gcode = `G1 X${X} Y${Y} Z${Z} F${F}`;
        this.sendCommand(gcode);
        return new Promise(resolve => setTimeout(resolve, 500));
    }

    setGripper({ ANGLE }) {
        const gcode = `M106 S${ANGLE}`;
        this.sendCommand(gcode);
        return new Promise(resolve => setTimeout(resolve, 300));
    }
    
    openGripper() {
        return this.setGripper({ ANGLE: 120 }); // Set your "open" angle
    }

    closeGripper() {
        return this.setGripper({ ANGLE: 30 }); // Set your "closed" angle
    }

    wait({ SECONDS }) {
        return new Promise(resolve => {
            setTimeout(() => {
                resolve();
            }, SECONDS * 1000);
        });
    }
}

module.exports = MeArmController;