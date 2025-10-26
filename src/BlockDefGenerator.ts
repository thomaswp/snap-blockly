import { BlockMorph, SpriteMorph, SyntaxElementMorph } from "sef/src/snap/Snap";
import * as Blockly from 'blockly/core';
import { Snap } from "sef";
import { block } from "blockly/core/tooltip";
import { inputTypes } from "blockly/core/inputs";

type InputGenerator = (inputName: string, blockDef: any) => any;

const labelMap = new Map<string, InputGenerator>();

labelMap.set('%n', (inputName: string, blockDef: any) => {
    // Numeric input
    return {
        type: 'input_value',
        check: 'Number'
    };
});

labelMap.set('%s', (inputName: string, blockDef: any) => {
    // String input
    return {
        type: 'input_value',
        check: 'String'
    };
});

labelMap.set('%b', (inputName: string, blockDef: any) => {
    // Boolean input
    return {
        type: 'input_value',
        check: 'Boolean'
    };
});

labelMap.set('%dir', (inputName: string, blockDef: any) => {
    // return {
    //     type: 'field_angle',
    //     clockwise: true,
    // };
    // We use a regular input because 1) this is the only way it
    // can be connected to other blocks, and 2) this is just for
    // accessibility anyway, so it'll all be keyboard input.
    return {
        type: 'input_value',
        check: 'Number'
    };
});

const genericInputTypes = [
    '%dst',
]

const specialBlockDefs = [
    {
        "type": "select_destination",
        "tooltip": "Select a destination",
        "helpUrl": "",
        "message0": "%1",
        "args0": [
            {
            "type": "field_dropdown",
            "name": "value",
            "options": [
                ['mouse-pointer', 'mouse-pointer'],
                [
                "sprite1",
                "sprite1"
                ],
                [
                "sprite2",
                "sprite2"
                ]
            ]
            },
        ],
        "output": null,
        "colour": 225,
        "inputsInline": true
    }         
];
const defaultsTypeMap = {
    '%dst': 'select_destination',
}

function getBlocklyTypeShadow(value: any) {
    switch (typeof value) {
        case 'number': return {
            "type": "math_number",
            "fields": {
                "NUM": value,
            }
        };
        case 'string': return {
            "type": "text",
            "fields": {
                "TEXT": value,
            }
        };
        case 'boolean': return {
            "type": "logic_boolean",
            "fields": {
                "BOOL": value,
            }
        };
        default: return null;
    }
}

function splitSpec(spec: string) {
    let word = '';
    const result: string[] = [];
    function addWord(w) {
        if ((w[0] === '%') && (w.length > 1)) {
            if (word !== '') {
                result.push(word);
                word = '';
            }
            result.push(w);
        } else {
            if (word !== '') {
                word += ' ' + w;
            } else {
                word = w;
            }
        }
    }

    spec.split(' ').forEach(each => addWord(each));
    if (word !== '') {
        result.push(word);
    }
    return result;
}

export class BlockDefGenerator {

    sprite: SpriteMorph;

    constructor() {
        this.sprite = Snap.sprites[0];
    }

    generate() {
        let limit = 20;
        const blocks = SpriteMorph.prototype.blocks;
        const blocklyDefs: any[] = specialBlockDefs.slice();
        const toolboxCategories = new Map<string, any[]>();

        const labelParts = SyntaxElementMorph.prototype.labelParts;

        for (const selector of Object.keys(blocks)) {
            const snapDef = blocks[selector] as any;
            console.log(snapDef);
            const spec = snapDef.spec as string;
            if (!spec) continue;

            const category = snapDef.category || 'other';
            if (!toolboxCategories.has(category)) {
                toolboxCategories.set(category, []);
            }

            const toolboxContents = {
                kind: 'block',
                type: selector,
            };
            toolboxCategories.get(category).push(toolboxContents);

            let message0 = '';
            const args0 = [];
            let argNumber = 1;

            const argTypes = []

            const parts = splitSpec(spec);
            parts.forEach(spec => {
                if (message0 !== '') message0 += ' ';
                if (spec[0] === '%' && spec.length > 1) {
                    const labelSpec = labelParts[spec];
                    if (!labelSpec) {
                        console.warn("No label part for", spec);
                        message0 += spec;
                        return;
                    }

                    const type = labelSpec.type;
                    if (type === 'symbol') {
                        message0 += `"${labelSpec.name}"`;
                        return;
                    }

                    if (type !== 'input') {
                        console.warn("Unhandled label part type:", type);
                        message0 += '???';
                        return;
                    }

                    argTypes.push(spec);

                    const name = 'arg' + argNumber;
                    message0 += `%${argNumber}`;
                    const argGenerator = labelMap.get(spec);
                    if (!argGenerator) {
                        if (!genericInputTypes.includes(spec)) {
                            console.warn("No generator for input", spec);
                        }
                        args0.push({ type: 'input_value', name});
                        return;
                    }
                    const argDef = argGenerator(spec, snapDef);
                    argDef["name"] = name;
                    args0.push(argDef);
                    argNumber++;
                } else if (spec[0] === '$' && spec.length > 1) {
                    message0 += `%${argNumber++}`;
                    console.warn("TODO: handle label inputs", spec);
                    // TODO: handle other special inputs
                } else {
                    message0 += spec;
                }
            });

            if (snapDef.defaults) {
                const inputs = {};
                snapDef.defaults.forEach((defValue: any, index: number) => {
                    const arg = args0[index];
                    if (arg.type !== 'input_value') return;

                    const argType = argTypes[index];
                    if (defaultsTypeMap[argType]) {
                        let value = defValue;
                        if (value instanceof Array) {
                            value = value[0];
                        }
                        // Use a special block for this input
                        inputs['arg' + (index + 1)] = {
                            shadow: {
                                type: defaultsTypeMap[argType],
                                fields: {
                                    'value': defValue
                                }
                            }
                        };
                        return;
                    }
                    // TODO: This only makes sense for literal inputs, but
                    // need other cases for dropdowns, etc.
                    inputs['arg' + (index + 1)] = {
                        shadow: getBlocklyTypeShadow(defValue),
                    }
                });
                toolboxContents['inputs'] = inputs;
            }

            blocklyDefs.push({
                type: selector,
                message0,
                args0,
                // TODO: tooltip, helpUrl
                tooltip: '',
                helpUrl: '',
                // TODO: Probably not, but auto seems to always multiline?
                inputsInline: true,
                colour: this.getColorForCategory(snapDef.category),
                ...this.getConnectionsForType(snapDef.type)
            });

            if (--limit <= 0) break;
        }
        console.log("Generated blockly definitions:", blocklyDefs);

        const toolbox = {
            kind: 'categoryToolbox',
            contents: Array.from(toolboxCategories.entries()).map(([category, contents]) => ({
                kind: 'category',
                name: category,
                contents
            }))
        };

        console.log("Generated toolbox:", toolbox);

        return { blocklyDefs, toolbox };
    }

    getColorForCategory(category: string) {
        // TODO: Expand this mapping
        switch (category) {
            case 'motion': return 120;
            case 'looks': return 160;
            case 'sound': return 200;
        }
    }

    getConnectionsForType(type: string) {
        switch (type) {
            case 'hat':
                return { nextStatement: null };
            case 'command':
                return { previousStatement: null, nextStatement: null };
            case 'reporter':
                return { output: null };
            case 'predicate':
                return { output: 'Boolean' };
            default:
                console.error(`Unknown block type: ${type}`);
                return {};
        }
    }



    generateSnapBlock(blocklyBlock: Blockly.Block) {
        const snapBlock = this.sprite.blockForSelector(blocklyBlock.type);
        let argIndex = 0;
        for (let i = 0; i < blocklyBlock.inputList.length; i++) {
            const input = blocklyBlock.inputList[i];
            if (input.connection?.type !== Blockly.ConnectionType.INPUT_VALUE) continue;
            if (input.connection?.isConnected()) {
                const blocklyChild = input.connection.targetBlock();
                this.setBlockInputValue(snapBlock, blocklyChild, argIndex);
            }
            argIndex++;
        }
        if (blocklyBlock.nextConnection?.isConnected()) {
            const nextBlock = blocklyBlock.nextConnection.targetBlock();
            snapBlock.nextBlock(this.generateSnapBlock(nextBlock));
        }
        return snapBlock;
    }

    setBlockInputValue(snapParent: BlockMorph, blocklyChild: Blockly.Block, argIndex: number) {
        const existingInput = snapParent.inputs()[argIndex];

        if (blocklyChild.type === 'math_number') {
            const value = (blocklyChild.getField('NUM') as Blockly.FieldNumber).getValue();    
            snapParent.revertToDefaultInput(existingInput);
            snapParent.inputs()[argIndex].setContents(value);
            return;
        }

        const childBlock = this.sprite.blockForSelector(blocklyChild.type);
        snapParent.replaceInput(existingInput, childBlock);
    }

    generateSnapCode(ws: Blockly.Workspace) {
        const blocks: BlockMorph[] = [];
        ws.getTopBlocks(true).forEach(block => {
            const snapBlock = this.generateSnapBlock(block);
            // console.log("Block:", block, ' -> ', snapBlock);
            blocks.push(snapBlock);
        });
        return blocks;
    }
}