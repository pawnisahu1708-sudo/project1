import Joi from "joi";

export const productSchema = Joi.object({
  categoryId: Joi.string().hex().length(24).required(),

  name: Joi.string().min(2).max(100).required(),

  description: Joi.string().allow(""),

  sku: Joi.string().required(),

  price: Joi.number().min(0).required(),

  discountPrice: Joi.number().min(0).allow(null),

  stock: Joi.number().integer().min(0).required()
});