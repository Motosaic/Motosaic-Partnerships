import { z } from "zod";

export const partnerSchema = z.object({
  first_name: z.string().min(1, "Required"),
  last_name: z.string().min(1, "Required"),
  role: z.enum(["GM", "Sales Manager", "Salesperson", "Owner", "Other"]),
  dealership_name: z.string().min(1, "Required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(7, "Valid phone required"),
  address_line1: z.string().optional().or(z.literal("")),
  address_line2: z.string().optional().or(z.literal("")),
  city: z.string().min(1, "Required"),
  state: z.string().length(2, "2-letter state"),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/, "Valid US ZIP"),
  brands: z.array(z.string()).min(1, "Pick at least one brand"),
  ships_out_of_state: z.boolean(),
  id_verification_method: z.enum(["In-person","Notary","Video call","Third-party service","Other"]),
  wants_pricing_deals: z.boolean(),
  notes: z.string().optional().or(z.literal("")),
  // honeypot
  website: z.string().max(0).optional(),
});

export type PartnerInput = z.infer<typeof partnerSchema>;
