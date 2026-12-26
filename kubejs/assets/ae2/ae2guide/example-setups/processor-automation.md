---
navigation:
  parent: example-setups/example-setups-index.md
  title: Processor Automation
  icon: logic_processor
---

# Processor Automation

Create separate processing patterns for printed silicon, Calculation, Logic and Engineering. Use a Pattern Provider for each machine route. Return each finished product to the network before requesting the next batch.

## Mechanical production

Keep each press in a Deployer. Encode only the material as the input and the print as the output. Route those prints into Mechanical Crafters with the other parts shown in EMI. Use processing patterns for these machines, not crafting patterns for a Molecular Assembler.

## Pressure Chamber

Send the five inputs together to the chamber's input interface. Each row below shows the ingredients for **one** processor. Use one of each item. Check EMI for the chamber layout and configure the output interface to return finished processors, not loose ingredients.

### Logic: 3 bar

<Row>
  <ItemImage id="printed_silicon" scale="2" />
  <ItemImage id="minecraft:redstone" scale="2" />
  <ItemImage id="create:electron_tube" scale="2" />
  <ItemImage id="powergrid:integrated_circuit" scale="2" />
  <ItemImage id="minecraft:gold_ingot" scale="2" />
</Row>

Output: one <ItemLink id="logic_processor" />.

### Engineering: 4 bar

<Row>
  <ItemImage id="printed_silicon" scale="2" />
  <ItemImage id="minecraft:redstone" scale="2" />
  <ItemImage id="create:electron_tube" scale="2" />
  <ItemImage id="powergrid:integrated_circuit" scale="2" />
  <ItemImage id="minecraft:diamond" scale="2" />
</Row>

Output: one <ItemLink id="engineering_processor" />.

If the job stalls, check the chamber pressure and confirm that the pattern uses the gold ingot or diamond directly, not a printed circuit.
