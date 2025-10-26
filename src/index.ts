import { Extension, Snap } from "sef";
import * as Blockly from 'blockly/core';
import * as En from 'blockly/msg/en';
import * as libraryBlocks from 'blockly/blocks';
import { BlockDefGenerator } from "./BlockDefGenerator";
import {registerFieldAngle} from '@blockly/field-angle';

console.log("Blockly module loaded.");

export class SnapBlockly extends Extension {


    init() {
        console.log("SnapBlockly extension initialized.");
        
        registerFieldAngle();

        const blockGenerator = new BlockDefGenerator();

        Blockly.common.defineBlocks(libraryBlocks.blocks);
        const { blocklyDefs, toolbox } = blockGenerator.generate();
        Blockly.common.defineBlocks(
            Blockly.common.createBlockDefinitionsFromJsonArray(blocklyDefs));

        // Register the blocks and generator with Blockly

        // Object.assign(javascriptGenerator.forBlock, forBlock);

        // Set up UI elements and inject Blockly
        // const codeDiv = document.getElementById('generatedCode').firstChild;
        // const outputDiv = document.getElementById('output');
        const blocklyDiv = document.createElement('div');
        document.body.appendChild(blocklyDiv);
        blocklyDiv.setAttribute('style', 'left:50%; top: 0; height: 100%; width: 100%; border: 1px solid #ccc; position: absolute;');
        const ws = Blockly.inject(blocklyDiv, {toolbox});

        // // Load the initial state from storage and run the code.
        // load(ws);
        // runCode();

        // Every time the workspace changes state, save the changes to storage.
        ws.addChangeListener((e) => {
        // UI events are things like scrolling, zooming, etc.
        // No need to save after one of these.
            if (e.isUiEvent) return;
            const sprite = blockGenerator.sprite;
            console.log(sprite);
            while (sprite.scripts.children.length > 0) {
                console.log("Cleared a script.");
                sprite.scripts.children[0].destroy();
            }
            const blocks = blockGenerator.generateSnapCode(ws);
            console.log(`Generated ${blocks.length} Snap blocks:`, blocks);
            for (const block of blocks) {
                sprite.scripts.add(block);
            }
            sprite.scripts.cleanUp();
        });

        Blockly.setLocale(En);
    }
}

const blockly = new SnapBlockly();
blockly.register();