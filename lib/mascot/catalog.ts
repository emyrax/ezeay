/**
 * Centralized catalog of all 30 unique Yuinx mascot PNG illustrations
 * stored in /public/mascot/.
 *
 * File names follow the repo's mascot_<snake_case> convention validated
 * by scripts/mascotNaming.test.ts.
 */
export const MASCOT_IMAGES = {
  announcingMegaphone: "/mascot/mascot_announcing_megaphone.png",
  carryingGroceryBag: "/mascot/mascot_carrying_grocery_bag.png",
  celebratingConfetti: "/mascot/mascot_celebrating_confetti.png",
  comparingOnlineDeals: "/mascot/mascot_comparing_online_deals.png",
  cryingBrokenGlasses: "/mascot/mascot_crying_broken_glasses.png",
  determinedFlexingFists: "/mascot/mascot_determined_flexing_fists.png",
  disconnectedUnpluggedCord: "/mascot/mascot_disconnected_unplugged_cord.png",
  drivingPackedCar: "/mascot/mascot_driving_packed_car.png",
  floatingInWater: "/mascot/mascot_floating_in_water.png",
  friendlySalute: "/mascot/mascot_friendly_salute.png",
  hikingWithBackpack: "/mascot/mascot_hiking_with_backpack.png",
  holdingTrophyOverhead: "/mascot/mascot_holding_trophy_overhead.png",
  holdingWalletCash: "/mascot/mascot_holding_wallet_cash.png",
  holdingYuinxCard: "/mascot/mascot_holding_yuinx_card.png",
  lookingThroughBinoculars: "/mascot/mascot_looking_through_binoculars.png",
  picnicPlayingUkulele: "/mascot/mascot_picnic_playing_ukulele.png",
  playingBasketball: "/mascot/mascot_playing_basketball.png",
  playingElectricGuitar: "/mascot/mascot_playing_electric_guitar.png",
  playingKeyboard: "/mascot/mascot_playing_keyboard.png",
  playingTennis: "/mascot/mascot_playing_tennis.png",
  relaxingArmchairPhone: "/mascot/mascot_relaxing_armchair_phone.png",
  ridingShoppingCart: "/mascot/mascot_riding_shopping_cart.png",
  sadHuggingKnees: "/mascot/mascot_sad_hugging_knees.png",
  singingWithMicrophone: "/mascot/mascot_singing_with_microphone.png",
  sleepingZzz: "/mascot/mascot_sleeping_zzz.png",
  socialPostThumbsUp: "/mascot/mascot_social_post_thumbs_up.png",
  spinningGoldCoin: "/mascot/mascot_spinning_gold_coin.png",
  tabletHighFive: "/mascot/mascot_tablet_high_five.png",
  travelingMapSuitcase: "/mascot/mascot_traveling_map_suitcase.png",
  waitingOnSuitcases: "/mascot/mascot_waiting_on_suitcases.png",
} as const;

export type MascotImageKey = keyof typeof MASCOT_IMAGES;

export const CHALLENGE_ARTWORK_MASCOTS = [
  MASCOT_IMAGES.playingBasketball,
  MASCOT_IMAGES.playingTennis,
  MASCOT_IMAGES.determinedFlexingFists,
  MASCOT_IMAGES.hikingWithBackpack,
  MASCOT_IMAGES.playingElectricGuitar,
  MASCOT_IMAGES.playingKeyboard,
] as const;
