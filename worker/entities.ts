import { IndexedEntity } from "./core-utils";
import type { Party, Site, BusinessTodo, PersonalTodo, Habit, Expense, Payment, Labour, WorkProgress, Settings } from "@shared/types";
// PARTY ENTITY
export class PartyEntity extends IndexedEntity<Party> {
  static readonly entityName = "party";
  static readonly indexName = "parties";
  static readonly initialState: Party = {
    id: "",
    name: "",
    type: "Client",
    contactPerson: "",
    phone: "",
    createdAt: 0,
  };
}
// SITE ENTITY
export class SiteEntity extends IndexedEntity<Site> {
  static readonly entityName = "site";
  static readonly indexName = "sites";
  static readonly initialState: Site = {
    id: "",
    name: "",
    location: "",
    status: "Planning",
    createdAt: 0,
  };
}
// BUSINESS TODO ENTITY
export class BusinessTodoEntity extends IndexedEntity<BusinessTodo> {
    static readonly entityName = "businessTodo";
    static readonly indexName = "businessTodos";
    static readonly initialState: BusinessTodo = {
        id: "",
        title: "",
        status: "Todo",
        priority: "Medium",
        createdAt: 0,
    };
}
// PERSONAL TODO ENTITY
export class PersonalTodoEntity extends IndexedEntity<PersonalTodo> {
    static readonly entityName = "personalTodo";
    static readonly indexName = "personalTodos";
    static readonly initialState: PersonalTodo = {
        id: "",
        task: "",
        completed: false,
        createdAt: 0,
    };
}
// HABIT ENTITY
export class HabitEntity extends IndexedEntity<Habit> {
    static readonly entityName = "habit";
    static readonly indexName = "habits";
    static readonly initialState: Habit = {
        id: "",
        name: "",
        goal: "Daily",
        streak: 0,
        completions: {},
        createdAt: 0,
    };
}
// EXPENSE ENTITY
export class ExpenseEntity extends IndexedEntity<Expense> {
    static readonly entityName = "expense";
    static readonly indexName = "expenses";
    static readonly initialState: Expense = {
        id: "",
        description: "",
        amount: 0,
        category: "Other",
        date: 0,
        createdAt: 0,
    };
}
// PAYMENT ENTITY
export class PaymentEntity extends IndexedEntity<Payment> {
    static readonly entityName = "payment";
    static readonly indexName = "payments";
    static readonly initialState: Payment = {
        id: "",
        amount: 0,
        date: 0,
        partyId: "",
        method: "Bank Transfer",
        createdAt: 0,
    };
}
// LABOUR ENTITY
export class LabourEntity extends IndexedEntity<Labour> {
    static readonly entityName = "labour";
    static readonly indexName = "labourers";
    static readonly initialState: Labour = {
        id: "",
        name: "",
        phone: "",
        specialization: "",
        dailyRate: 0,
        createdAt: 0,
    };
}
// WORK PROGRESS ENTITY
export class WorkProgressEntity extends IndexedEntity<WorkProgress> {
    static readonly entityName = "workProgress";
    static readonly indexName = "workProgresses";
    static readonly initialState: WorkProgress = {
        id: "",
        siteId: "",
        date: 0,
        update: "",
        percentageComplete: 0,
        createdAt: 0,
    };
}
// SETTINGS ENTITY
export class SettingsEntity extends IndexedEntity<Settings> {
    static readonly entityName = "settings";
    static readonly indexName = "settings"; // Not really indexed, but required
    static readonly initialState: Settings = {
        id: "default",
        createdAt: 0,
    };
}