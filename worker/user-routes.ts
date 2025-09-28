import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import type { Env } from './core-utils';
import { PartyEntity, SiteEntity, BusinessTodoEntity, PersonalTodoEntity, HabitEntity, ExpenseEntity, PaymentEntity, LabourEntity, WorkProgressEntity, SettingsEntity } from "./entities";
import { ok, bad, notFound } from './core-utils';
import type { Party, Site, BusinessTodo, PersonalTodo, Habit, Expense, Payment, Labour, WorkProgress, Settings } from "@shared/types";
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // --- PARTIES API ---
  const partySchema = z.object({
    name: z.string().min(1, "Name is required"),
    type: z.enum(["Client", "Vendor", "Supplier", "Labour"]),
    contactPerson: z.string().min(1, "Contact person is required"),
    phone: z.string().min(1, "Phone number is required"),
    email: z.string().email().optional().or(z.literal('')),
    address: z.string().optional(),
  });
  app.get('/api/parties', async (c) => {
    const page = await PartyEntity.list(c.env);
    return ok(c, page);
  });
  app.post('/api/parties', zValidator('json', partySchema), async (c) => {
    const body = c.req.valid('json');
    const partyData: Party = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    const newParty = await PartyEntity.create(c.env, partyData);
    return ok(c, newParty);
  });
  app.put('/api/parties/:id', zValidator('json', partySchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const party = new PartyEntity(c.env, id);
    if (!await party.exists()) return notFound(c, 'Party not found');
    await party.patch(body);
    return ok(c, await party.getState());
  });
  app.delete('/api/parties/:id', async (c) => {
    const id = c.req.param('id');
    if (!await PartyEntity.delete(c.env, id)) return notFound(c, 'Party not found');
    return ok(c, { id, deleted: true });
  });
  // --- SITES API ---
  const siteSchema = z.object({
    name: z.string().min(1, "Name is required"),
    location: z.string().min(1, "Location is required"),
    status: z.enum(["Planning", "In Progress", "Completed", "On Hold"]),
    startDate: z.number().optional(),
    endDate: z.number().optional(),
  });
  app.get('/api/sites', async (c) => {
    const page = await SiteEntity.list(c.env);
    return ok(c, page);
  });
  app.post('/api/sites', zValidator('json', siteSchema), async (c) => {
    const body = c.req.valid('json');
    const siteData: Site = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    const newSite = await SiteEntity.create(c.env, siteData);
    return ok(c, newSite);
  });
  app.put('/api/sites/:id', zValidator('json', siteSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const site = new SiteEntity(c.env, id);
    if (!await site.exists()) return notFound(c, 'Site not found');
    await site.patch(body);
    return ok(c, await site.getState());
  });
  app.delete('/api/sites/:id', async (c) => {
    const id = c.req.param('id');
    if (!await SiteEntity.delete(c.env, id)) return notFound(c, 'Site not found');
    return ok(c, { id, deleted: true });
  });
  // --- BUSINESS TODOS API ---
  const businessTodoSchema = z.object({
    title: z.string().min(1),
    status: z.enum(["Todo", "In Progress", "Done"]),
    priority: z.enum(["Low", "Medium", "High"]),
    dueDate: z.number().optional(),
  });
  app.get('/api/business-todos', async (c) => ok(c, await BusinessTodoEntity.list(c.env)));
  app.post('/api/business-todos', zValidator('json', businessTodoSchema), async (c) => {
    const body = c.req.valid('json');
    const todo: BusinessTodo = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await BusinessTodoEntity.create(c.env, todo));
  });
  app.put('/api/business-todos/:id', zValidator('json', businessTodoSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const todo = new BusinessTodoEntity(c.env, id);
    if (!await todo.exists()) return notFound(c, 'Todo not found');
    await todo.patch(body);
    return ok(c, await todo.getState());
  });
  app.delete('/api/business-todos/:id', async (c) => {
    const id = c.req.param('id');
    if (!await BusinessTodoEntity.delete(c.env, id)) return notFound(c, 'Todo not found');
    return ok(c, { id, deleted: true });
  });
  // --- PERSONAL TODOS API ---
  const personalTodoSchema = z.object({
    task: z.string().min(1),
    completed: z.boolean(),
  });
  app.get('/api/personal-todos', async (c) => ok(c, await PersonalTodoEntity.list(c.env)));
  app.post('/api/personal-todos', zValidator('json', personalTodoSchema), async (c) => {
    const body = c.req.valid('json');
    const todo: PersonalTodo = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await PersonalTodoEntity.create(c.env, todo));
  });
  app.put('/api/personal-todos/:id', zValidator('json', personalTodoSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const todo = new PersonalTodoEntity(c.env, id);
    if (!await todo.exists()) return notFound(c, 'Todo not found');
    await todo.patch(body);
    return ok(c, await todo.getState());
  });
  app.delete('/api/personal-todos/:id', async (c) => {
    const id = c.req.param('id');
    if (!await PersonalTodoEntity.delete(c.env, id)) return notFound(c, 'Todo not found');
    return ok(c, { id, deleted: true });
  });
  // --- HABITS API ---
  const habitSchema = z.object({
    name: z.string().min(1),
    goal: z.string().min(1),
    streak: z.number().optional(),
    lastCompleted: z.number().optional(),
    completions: z.record(z.string(), z.boolean()).optional(),
  });
  app.get('/api/habits', async (c) => ok(c, await HabitEntity.list(c.env)));
  app.post('/api/habits', zValidator('json', habitSchema), async (c) => {
    const body = c.req.valid('json');
    const habit: Habit = { id: crypto.randomUUID(), streak: 0, completions: {}, ...body, createdAt: Date.now() };
    return ok(c, await HabitEntity.create(c.env, habit));
  });
  app.put('/api/habits/:id', zValidator('json', habitSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const habit = new HabitEntity(c.env, id);
    if (!await habit.exists()) return notFound(c, 'Habit not found');
    await habit.patch(body);
    return ok(c, await habit.getState());
  });
  app.delete('/api/habits/:id', async (c) => {
    const id = c.req.param('id');
    if (!await HabitEntity.delete(c.env, id)) return notFound(c, 'Habit not found');
    return ok(c, { id, deleted: true });
  });
  // --- EXPENSES API ---
  const expenseSchema = z.object({
    description: z.string().min(1),
    amount: z.number().positive(),
    category: z.enum(['Materials', 'Labour', 'Tools', 'Fuel', 'Marketing', 'Office', 'Other']),
    date: z.number(),
    siteId: z.string().optional(),
    partyId: z.string().optional(),
  });
  app.get('/api/expenses', async (c) => ok(c, await ExpenseEntity.list(c.env)));
  app.post('/api/expenses', zValidator('json', expenseSchema), async (c) => {
    const body = c.req.valid('json');
    const expense: Expense = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await ExpenseEntity.create(c.env, expense));
  });
  app.put('/api/expenses/:id', zValidator('json', expenseSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const expense = new ExpenseEntity(c.env, id);
    if (!await expense.exists()) return notFound(c, 'Expense not found');
    await expense.patch(body);
    return ok(c, await expense.getState());
  });
  app.delete('/api/expenses/:id', async (c) => {
    const id = c.req.param('id');
    if (!await ExpenseEntity.delete(c.env, id)) return notFound(c, 'Expense not found');
    return ok(c, { id, deleted: true });
  });
  // --- PAYMENTS API ---
  const paymentSchema = z.object({
    amount: z.number().positive(),
    date: z.number(),
    partyId: z.string(),
    siteId: z.string().optional(),
    method: z.enum(['Bank Transfer', 'Cash', 'Cheque', 'Online']),
    notes: z.string().optional(),
  });
  app.get('/api/payments', async (c) => ok(c, await PaymentEntity.list(c.env)));
  app.post('/api/payments', zValidator('json', paymentSchema), async (c) => {
    const body = c.req.valid('json');
    const payment: Payment = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await PaymentEntity.create(c.env, payment));
  });
  app.put('/api/payments/:id', zValidator('json', paymentSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const payment = new PaymentEntity(c.env, id);
    if (!await payment.exists()) return notFound(c, 'Payment not found');
    await payment.patch(body);
    return ok(c, await payment.getState());
  });
  app.delete('/api/payments/:id', async (c) => {
    const id = c.req.param('id');
    if (!await PaymentEntity.delete(c.env, id)) return notFound(c, 'Payment not found');
    return ok(c, { id, deleted: true });
  });
  // --- LABOUR API ---
  const labourSchema = z.object({
    name: z.string().min(1),
    phone: z.string().min(1),
    specialization: z.string().min(1),
    dailyRate: z.number().positive(),
  });
  app.get('/api/labour', async (c) => ok(c, await LabourEntity.list(c.env)));
  app.post('/api/labour', zValidator('json', labourSchema), async (c) => {
    const body = c.req.valid('json');
    const labour: Labour = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await LabourEntity.create(c.env, labour));
  });
  app.put('/api/labour/:id', zValidator('json', labourSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const labour = new LabourEntity(c.env, id);
    if (!await labour.exists()) return notFound(c, 'Labourer not found');
    await labour.patch(body);
    return ok(c, await labour.getState());
  });
  app.delete('/api/labour/:id', async (c) => {
    const id = c.req.param('id');
    if (!await LabourEntity.delete(c.env, id)) return notFound(c, 'Labourer not found');
    return ok(c, { id, deleted: true });
  });
  // --- WORK PROGRESS API ---
  const workProgressSchema = z.object({
    siteId: z.string().min(1),
    date: z.number(),
    update: z.string().min(1),
    percentageComplete: z.number().min(0).max(100),
  });
  app.get('/api/work-progress', async (c) => ok(c, await WorkProgressEntity.list(c.env)));
  app.post('/api/work-progress', zValidator('json', workProgressSchema), async (c) => {
    const body = c.req.valid('json');
    const progress: WorkProgress = { id: crypto.randomUUID(), ...body, createdAt: Date.now() };
    return ok(c, await WorkProgressEntity.create(c.env, progress));
  });
  app.put('/api/work-progress/:id', zValidator('json', workProgressSchema.partial()), async (c) => {
    const id = c.req.param('id');
    const body = c.req.valid('json');
    const progress = new WorkProgressEntity(c.env, id);
    if (!await progress.exists()) return notFound(c, 'Work progress not found');
    await progress.patch(body);
    return ok(c, await progress.getState());
  });
  app.delete('/api/work-progress/:id', async (c) => {
    const id = c.req.param('id');
    if (!await WorkProgressEntity.delete(c.env, id)) return notFound(c, 'Work progress not found');
    return ok(c, { id, deleted: true });
  });
  // --- SETTINGS API ---
  const settingsSchema = z.object({
    telegramApiKey: z.string().optional(),
    googleSheetsUrl: z.string().url().optional().or(z.literal('')),
    webhookSecret: z.string().optional(),
    googleGeminiApiKey: z.string().optional(),
  });
  app.get('/api/settings', async (c) => {
    const settings = new SettingsEntity(c.env, 'default');
    return ok(c, await settings.getState());
  });
  app.put('/api/settings', zValidator('json', settingsSchema), async (c) => {
    const body = c.req.valid('json');
    const settings = new SettingsEntity(c.env, 'default');
    if (!await settings.exists()) {
        const settingsData: Settings = { id: 'default', ...body, createdAt: Date.now() };
        await SettingsEntity.create(c.env, settingsData);
    } else {
        await settings.patch(body);
    }
    return ok(c, await settings.getState());
  });
  // --- WEBHOOK API ---
  const webhookExpenseSchema = z.object({
    description: z.string(),
    amount: z.number(),
    category: z.enum(['Materials', 'Labour', 'Tools', 'Fuel', 'Marketing', 'Office', 'Other']).default('Other'),
  });
  app.post('/api/webhook/telegram', async (c) => {
    const secret = c.req.header('X-Telegram-Bot-Api-Secret-Token');
    const settings = await new SettingsEntity(c.env, 'default').getState();
    if (!settings.webhookSecret || secret !== settings.webhookSecret) {
      return bad(c, 'Unauthorized');
    }
    const body = await c.req.json();
    const parsed = webhookExpenseSchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid payload');
    }
    const expenseData: Expense = {
      id: crypto.randomUUID(),
      ...parsed.data,
      date: Date.now(),
      createdAt: Date.now(),
    };
    await ExpenseEntity.create(c.env, expenseData);
    return ok(c, { message: 'Expense created successfully' });
  });
  // --- AI CHAT API ---
  const aiChatSchema = z.object({
    prompt: z.string().min(1, "Prompt is required"),
  });
  app.post('/api/ai/chat', zValidator('json', aiChatSchema), async (c) => {
    const { prompt } = c.req.valid('json');
    const settings = await new SettingsEntity(c.env, 'default').getState();
    const apiKey = settings.googleGeminiApiKey;
    if (!apiKey) {
      return bad(c, 'Google Gemini API key is not configured in settings.');
    }
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;
    try {
      const response = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      if (!response.ok) {
        const errorBody = await response.text();
        console.error("Gemini API Error:", errorBody);
        return bad(c, `Error from Gemini API: ${response.statusText}`);
      }
      const data = await response.json() as any;
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        return bad(c, 'Failed to extract text from Gemini API response.');
      }
      return ok(c, { response: text });
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      return c.json({ success: false, error: 'Internal Server Error while contacting AI service' }, 500);
    }
  });
}