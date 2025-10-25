import { SpriteMorph } from "sef/src/snap/Snap";

type InputGenerator = (inputName: string, blockDef: any) => any;

const labelMap = new Map<string, InputGenerator>();

labelMap.set('%n', (inputName: string, blockDef: any) => {
    // Numeric input
    return {
        type: 'input_value',
        check: 'Number'
    };
});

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
    generate() {
        let limit = 1;
        const blocks = SpriteMorph.prototype.blocks;
        const blocklyDefs = [];
        for (const selector of Object.keys(blocks)) {
            const snapDef = blocks[selector] as any;
            console.log(snapDef);
            const spec = snapDef.spec as string;
            if (!spec) continue;
            let message = '';
            const args0 = [];
            let argNumber = 1;

            const parts = splitSpec(spec);
            parts.forEach(spec => {
                if (message !== '') message += ' ';
                if (spec[0] === '%' && spec.length > 1) {
                    message += `%${argNumber}`;
                    const argGenerator = labelMap.get(spec);
                    if (!argGenerator) {
                        console.warn("No generator for input", spec);
                        args0.push({ type: 'input_value', name: spec });
                        return;
                    }
                    const argDef = argGenerator(spec, snapDef);
                    argDef["name"] = 'arg' + argNumber;
                    args0.push(argDef);
                    argNumber++;
                } else if (spec[0] === '$' && spec.length > 1) {
                    message += `%${argNumber++}`;
                    console.warn("TODO: handle label inputs", spec);
                    // TODO: handle other special inputs
                } else {
                    message += spec;
                }
            });

            blocklyDefs.push({
                type: selector,
                message,
                args0,
                // TODO: tooltip, helpUrl
                colour: this.getColorForCategory(snapDef.category),
                ...this.getConnectionsForType(snapDef.type)
            });

            if (limit-- <= 0) break;
        }
        console.log("Generated blockly definitions:", blocklyDefs);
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
}