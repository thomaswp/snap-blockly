import { Extension, Snap } from "sef";
import { SpriteMorph } from "sef/src/snap/Snap";
import * as Blockly from 'blockly/core';
import * as En from 'blockly/msg/en';
import * as libraryBlocks from 'blockly/blocks';
import { toolbox } from "./toolbox";
import { blocks } from "./blocks";
import { BlockDefGenerator } from "./BlockDefGenerator";

console.log("Blockly module loaded.");

export class SnapBlockly extends Extension {


    init() {
        console.log("SnapBlockly extension initialized.");

        new BlockDefGenerator().generate();

        // Register the blocks and generator with Blockly
        Blockly.common.defineBlocks(libraryBlocks);
        Blockly.common.defineBlocks(blocks);
        // Object.assign(javascriptGenerator.forBlock, forBlock);

        // Set up UI elements and inject Blockly
        // const codeDiv = document.getElementById('generatedCode').firstChild;
        // const outputDiv = document.getElementById('output');
        const blocklyDiv = document.createElement('div');
        document.body.appendChild(blocklyDiv);
        blocklyDiv.style = 'left:0; top: 0; height: 100%; width: 100%; border: 1px solid #ccc; position: absolute;';
        const ws = Blockly.inject(blocklyDiv, {toolbox});

        // // Load the initial state from storage and run the code.
        // load(ws);
        // runCode();

        // Every time the workspace changes state, save the changes to storage.
        ws.addChangeListener((e) => {
        // UI events are things like scrolling, zooming, etc.
        // No need to save after one of these.
            if (e.isUiEvent) return;
        });

        Blockly.setLocale(En);
    }
}

const blockly = new SnapBlockly();
blockly.register();