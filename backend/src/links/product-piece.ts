import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import JewelleryModule from "../modules/jewellery"

export default defineLink(ProductModule.linkable.product, JewelleryModule.linkable.piece)
