// Complicated Bees gives every nest state full block light, even when empty.
BlockEvents.modification(event => {
    event.modify('complicated_bees:bee_nest', block => {
        block.lightEmission = 0
    })
})
