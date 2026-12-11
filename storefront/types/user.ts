import { z } from "zod";

export const AddressSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  fullName: z.string().min(2),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  isDefault: z.boolean(),
});
export type Address = z.infer<typeof AddressSchema>;

export const GenderSchema = z.enum([
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to say",
]);
export type Gender = z.infer<typeof GenderSchema>;

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  gender: GenderSchema.optional(),
  dob: z.string().optional(),
  avatar: z.string().url().optional(),
  addresses: z.array(AddressSchema),
  createdAt: z.string(),
});
export type User = z.infer<typeof UserSchema>;
