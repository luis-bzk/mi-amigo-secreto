import { z } from 'zod';
import { addMissingSizeIssues, memberCardSchema } from '@/features/members/schemas';
import { SIZE_FIELDS } from '@/features/members/sizes';

export const CURRENCIES = ['EUR', 'USD', 'MXN', 'PEN', 'COP', 'ARS', 'CLP'] as const;

export const GROUP_LIMITS = {
  name: { min: 3, max: 60 },
  description: 500,
  location: 120,
  members: { min: 3, max: 50, default: 10 },
  budgetMax: 1_000_000,
} as const;

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => value || undefined);

const optionalMoney = z
  .number({ error: 'Escribe un número' })
  .min(0, 'No puede ser negativo')
  .max(GROUP_LIMITS.budgetMax, 'Es demasiado alto')
  .optional();

// Fields shared by the client form and the server input.
const groupBaseShape = {
  name: z
    .string()
    .trim()
    .min(GROUP_LIMITS.name.min, 'Mínimo 3 caracteres')
    .max(GROUP_LIMITS.name.max, 'Máximo 60 caracteres'),
  description: optionalText(GROUP_LIMITS.description, 'Máximo 500 caracteres'),
  location: optionalText(GROUP_LIMITS.location, 'Máximo 120 caracteres'),
  budgetMin: optionalMoney,
  budgetMax: optionalMoney,
  currency: z.enum(CURRENCIES),
  maxMembers: z
    .number()
    .int()
    .min(GROUP_LIMITS.members.min, 'Mínimo 3 participantes')
    .max(GROUP_LIMITS.members.max, 'Máximo 50 participantes'),
  // Sizes every participant must give (clothes as gifts). Empty: no sizes asked.
  sizeFields: z.array(z.enum(SIZE_FIELDS)).max(SIZE_FIELDS.length),
};

type ScheduleFields = {
  eventAt: string;
  joinDeadline: string;
  budgetMin?: number;
  budgetMax?: number;
};

// Same business rules as the database (DEADLINE_IN_PAST, EVENT_BEFORE_DEADLINE, budget_range).
// On edit the deadline may already be past (a group closed by date can still be renamed).
const scheduleRefinement =
  ({ requireFutureDeadline }: { requireFutureDeadline: boolean }) =>
  (data: ScheduleFields, ctx: z.RefinementCtx) => {
    const event = new Date(data.eventAt);
    const deadline = new Date(data.joinDeadline);

    if (Number.isNaN(event.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['eventAt'], message: 'Elige la fecha del evento' });
    }
    if (Number.isNaN(deadline.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['joinDeadline'], message: 'Elige la fecha límite' });
    } else if (requireFutureDeadline && deadline <= new Date()) {
      ctx.addIssue({
        code: 'custom',
        path: ['joinDeadline'],
        message: 'Debe ser una fecha futura',
      });
    }
    checkOrderAndBudget(data, ctx, event, deadline);
  };

const refineSchedule = scheduleRefinement({ requireFutureDeadline: true });
const refineEditSchedule = scheduleRefinement({ requireFutureDeadline: false });

function checkOrderAndBudget(
  data: ScheduleFields,
  ctx: z.RefinementCtx,
  event: Date,
  deadline: Date,
) {
  if (!Number.isNaN(event.getTime()) && !Number.isNaN(deadline.getTime()) && event < deadline) {
    ctx.addIssue({
      code: 'custom',
      path: ['eventAt'],
      message: 'El evento debe ser después de la fecha límite',
    });
  }
  if (data.budgetMin != null && data.budgetMax != null && data.budgetMax < data.budgetMin) {
    ctx.addIssue({
      code: 'custom',
      path: ['budgetMax'],
      message: 'Debe ser mayor o igual que el mínimo',
    });
  }
}

// Client form: dates come from <input type="datetime-local"> (local, no zone).
export const createGroupFormSchema = z
  .object({
    ...groupBaseShape,
    eventAt: z.string().min(1, 'Elige la fecha del evento'),
    joinDeadline: z.string().min(1, 'Elige la fecha límite'),
    ...memberCardSchema.shape,
  })
  .superRefine(refineSchedule)
  .superRefine((data, ctx) => addMissingSizeIssues(data, data.sizeFields, ctx));

// Server Action input: dates already converted to ISO with offset by the client.
export const createGroupInputSchema = z
  .object({
    ...groupBaseShape,
    eventAt: z.iso.datetime({ offset: true }),
    joinDeadline: z.iso.datetime({ offset: true }),
    ...memberCardSchema.shape,
  })
  .superRefine(refineSchedule)
  .superRefine((data, ctx) => addMissingSizeIssues(data, data.sizeFields, ctx));

export type CreateGroupFormValues = z.input<typeof createGroupFormSchema>;
export type CreateGroupInput = z.input<typeof createGroupInputSchema>;

// Edit group (owner, before the draw): group fields only, no card.
export const updateGroupFormSchema = z
  .object({
    ...groupBaseShape,
    eventAt: z.string().min(1, 'Elige la fecha del evento'),
    joinDeadline: z.string().min(1, 'Elige la fecha límite'),
  })
  .superRefine(refineEditSchedule);

export const updateGroupInputSchema = z
  .object({
    groupId: z.uuid(),
    ...groupBaseShape,
    eventAt: z.iso.datetime({ offset: true }),
    joinDeadline: z.iso.datetime({ offset: true }),
  })
  .superRefine(refineEditSchedule);

export type UpdateGroupFormValues = z.input<typeof updateGroupFormSchema>;
export type UpdateGroupInput = z.input<typeof updateGroupInputSchema>;

// Fields validated on each wizard step (react-hook-form trigger()).
export const CREATE_GROUP_STEPS = [
  { title: 'El grupo', fields: ['name', 'description', 'location'] },
  {
    title: 'Fechas y participantes',
    fields: [
      'eventAt',
      'joinDeadline',
      'budgetMin',
      'budgetMax',
      'currency',
      'sizeFields',
      'maxMembers',
    ],
  },
  {
    title: 'Tu carta',
    fields: ['displayName', 'hint', 'interests', 'avoid', 'clothingSize', 'bottomSize', 'shoeSize'],
  },
] as const satisfies readonly { title: string; fields: readonly (keyof CreateGroupFormValues)[] }[];
