# TokenWeave

![Engine](https://img.shields.io/badge/JavaScript-Browser-126459) · [Run from a terminal](#run-from-a-terminal) · [Animated walkthrough](#local-walkthrough)

Train a small subword tokenizer and replay each merge to see how repeated patterns shape a vocabulary.

![TokenWeave showing 36 characters encoded as 19 colored tokens, an exact round trip and a graph of the 24 training merges](./preview.png)

**[Download app ZIP](https://github.com/bini804/TokenWeave/archive/refs/heads/main.zip)** · [Full-size preview](./preview.png) · [Tests](./test.cjs)

Extract the ZIP and open `index.html` in a modern browser. Training runs locally without a model download.

## Try it

1. Move **Applied merges** to zero. The phrase `replaying playful games and learning` starts at 36 individual code points.
2. Choose **Next merge** or select a row in **Learned pairs**. Watch the corpus count change as the model learns.
3. After 24 merges the corpus has fallen from 231 tokens to 78. The separate phrase takes 19 tokens, a 47.2% reduction. Choose the first token to inspect how it was formed.
4. Try `playful 🪁 کھیل` as the test phrase. Choose **Learn & tokenize** and check the exact round trip. Unseen characters are preserved.

## Algorithm and scope

The engine implements character-based byte pair encoding. It splits words into Unicode code points, keeping punctuation and whitespace separate. Each round counts adjacent pairs within words. The first pair encountered wins ties. The winning pair is replaced left to right without overlap. For example, `aaa` contains two adjacent occurrences of `aa` but permits only one replacement.

Training stops at the merge limit or when no frequency meets the minimum. Encoding applies the chosen prefix of learned rules. Joining tokens recovers the input. **Export JSON** saves the results for analysis.

This teaching model has no fixed byte vocabulary or external model compatibility. Counts use code points, so one visible glyph can span multiple tokens. Inputs are limited to 12,000 UTF-16 units for training, 1,000 for testing and 80 merges. Training rescans the corpus after each merge.

## Test and extend

Run `node --test test.cjs` from this folder with Node.js 20 or newer. No package installation is needed. See [engine.js](./engine.js) for the trainer and encoder, [app.js](./app.js) for replay and [style.css](./style.css) for layout.

## Local walkthrough

![Animated walkthrough of TokenWeave showing token replay with synthetic data](./tour.gif)

[Open the second screenshot](./example.png)

### Run from a terminal

Use Git and Python 3.10 or newer. Python serves the static files on your computer. The calculations run in your browser. On Windows you can replace `python` with `py`.

```sh
git clone https://github.com/bini804/TokenWeave.git
cd TokenWeave
python -m http.server 8180 --bind 127.0.0.1
```

Visit [localhost on port 8180](http://127.0.0.1:8180/). Stop the server with Ctrl+C. With Node.js 20 or newer, run the tests from the same folder.

```sh
node --test test.cjs
```

### Architecture

```mermaid
flowchart LR
    A["Text corpus"] --> B["Pair merges"]
    B --> C["Token replay"]
```

