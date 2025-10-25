
import * as Blockly from 'blockly/core';

const forward =
{
    "type": "forward",
    "tooltip": "stuff",
    "helpUrl": "",
    "message0": "move %1 steps",
    "args0": [
        {
            "type": "input_value",
            "name": "steps",
            "check": "Number",
            "shadow": {
                "type": "number",
                "fields": {
                    "NUM": 10
                }
            }
        },
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": 225
}

export const blocks = Blockly.common.createBlockDefinitionsFromJsonArray([
    forward
]);