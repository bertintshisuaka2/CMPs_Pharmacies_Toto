import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";

export const authRouter = router({
  getMainPin: publicProcedure.query(async () => {
    const pin = await db.getMainPin();
    return { pin };
  }),

  getDocPin: publicProcedure.query(async () => {
    const pin = await db.getDocPin();
    return { pin };
  }),

  verifyMainPin: publicProcedure
    .input(z.object({ pin: z.string().length(4) }))
    .query(async ({ input }) => {
      const correctPin = await db.getMainPin();
      return { valid: input.pin === correctPin };
    }),

  verifyDocPin: publicProcedure
    .input(z.object({ pin: z.string().length(4) }))
    .query(async ({ input }) => {
      const correctPin = await db.getDocPin();
      return { valid: input.pin === correctPin };
    }),
});
