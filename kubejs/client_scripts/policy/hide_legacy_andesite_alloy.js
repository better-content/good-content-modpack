function bcHideLegacyAlloyItems(event) {
    event.hide('create:andesite_alloy')
    event.hide('kubejs:molten_andesite_alloy_bucket')
}
function bcHideLegacyAlloyFluid(event) { event.hide('kubejs:molten_andesite_alloy') }
JEIEvents.hideItems(bcHideLegacyAlloyItems)
JEIEvents.hideFluids(bcHideLegacyAlloyFluid)
if (Platform.isLoaded('emi') && typeof EMIEvents !== 'undefined') {
    EMIEvents.hideItems(bcHideLegacyAlloyItems)
    EMIEvents.hideFluids(bcHideLegacyAlloyFluid)
}
