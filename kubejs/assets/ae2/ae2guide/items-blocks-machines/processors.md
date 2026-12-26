---
navigation:
  parent: items-blocks-machines/items-blocks-machines-index.md
  title: Processors
  icon: logic_processor
  position: 010
categories:
- misc ingredients blocks
item_ids:
- ae2:logic_processor
- ae2:calculation_processor
- ae2:engineering_processor
- ae2:printed_silicon
- ae2:printed_logic_processor
- ae2:printed_calculation_processor
- ae2:printed_engineering_processor
- ae2:silicon
---

# Processors

Mill Certus and smelt the dust for silicon. Put the <ItemLink id="silicon_press" /> in a Create Deployer and feed it silicon on a belt or depot. The press stays in the Deployer. The other presses work the same way on Certus, gold and diamonds. Feed a bronze block instead to copy a press.

## Calculation

<RecipeFor id="printed_calculation_processor" />

Combine the printed Calculation Circuit, redstone and printed silicon in a vertical line of Mechanical Crafters, in that order from the top.

<RecipeFor id="calculation_processor" />

## Logic and Engineering

Use Mechanical Crafters with a printed Logic Circuit (gold) or Engineering Circuit (diamond), printed silicon, redstone dust, a Create Electron Tube and a PowerGrid Integrated Circuit. Check EMI for the placement.

Alternatively, a PneumaticCraft Pressure Chamber uses the same four supporting parts but skips printing the gold or diamond:

* Logic: add one gold ingot and reach 3 bar.
* Engineering: add one diamond and reach 4 bar.

See [Processor Automation](../example-setups/processor-automation.md) for the processing patterns.
