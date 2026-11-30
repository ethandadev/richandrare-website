import { MedusaService } from "@medusajs/framework/utils"
import HeroSlide from "./models/hero-slide"
import Boutique from "./models/boutique"
import Page from "./models/page"
import CollectionStory from "./models/collection-story"
import SiteSetting from "./models/setting"
import PressItem from "./models/press-item"
import Appointment from "./models/appointment"

class ContentModuleService extends MedusaService({
  HeroSlide,
  Boutique,
  Page,
  CollectionStory,
  SiteSetting,
  PressItem,
  Appointment,
}) {}

export default ContentModuleService
