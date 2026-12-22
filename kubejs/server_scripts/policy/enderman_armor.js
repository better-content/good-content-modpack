// Filter in KubeJS before Rhino wraps each joining mob. This also covers saved Endermen.
var BcEndermanAttributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes')

EntityEvents.spawned('minecraft:enderman', function (event) {
    // Rejoining must not stack modifiers.
    event.getEntity().getAttribute(BcEndermanAttributes.ARMOR).setBaseValue(4.0)
})
