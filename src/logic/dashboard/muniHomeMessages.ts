import type { UpcomingCalendarEvent } from '../calendar/calendarRepository';
import { formatMinorToMoney } from '../finance/moneyMath';
import type { DoseOccurrenceView } from '../medicine/doseRepository';
import { isDoseOverdueMissed } from '../medicine/medicineRules';
import type { DashboardOverviewData } from './dashboardOverview';

export function muniDayPeriod(now: Date) {
  const hour = now.getHours();
  return hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
}

function scheduleLabel(time: number, now: Date, allDay = false) {
  const date = new Date(time);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const day = date.toDateString() === now.toDateString() ? 'today'
    : date.toDateString() === tomorrow.toDateString() ? 'tomorrow'
      : date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  return allDay ? day : `${day} at ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

function shortName(name: string) {
  return name.length > 48 ? `${name.slice(0, 47)}…` : name;
}

export function buildMuniHomeMessages({
  overview, calendarEvent, doses, displayName, now,
}: {
  overview: DashboardOverviewData;
  calendarEvent: UpcomingCalendarEvent | null;
  doses: DoseOccurrenceView[];
  displayName: string;
  now: Date;
}): string[] {
  const firstName = displayName === 'Tinipigan User' ? '' : displayName.trim().split(/\s+/)[0];
  const messages = [`Good ${muniDayPeriod(now)}${firstName ? `, ${shortName(firstName)}` : ''}!`];
  const nowMs = now.getTime();
  const finance = overview.finance;

  if (finance && finance.expense.month > Math.max(0, finance.income.month)) {
    const difference = formatMinorToMoney(finance.expense.month - finance.income.month, finance.currency);
    messages.push(`Your spending is ${difference} above your logged income this month. Time to review your Budget?`);
  } else if (finance?.hasExpenseToday) {
    const spent = finance.expense.day;
    messages.push(spent > 0
      ? `You've logged ${formatMinorToMoney(spent, finance.currency)} in expenses today.`
      : 'You’ve logged expenses today. You can review them in Budget.');
  } else if (finance) {
    messages.push('No expenses logged today. Remember to log any spending you want to track.');
  }

  const remainingDoses = doses
    .filter(dose => dose.status === 'scheduled')
    .map(dose => ({ dose, time: Math.max(dose.scheduledAt, dose.snoozeUntil ?? dose.scheduledAt) }))
    .sort((a, b) => a.time - b.time);
  const nextDose = remainingDoses.find(({ dose }) =>
    !isDoseOverdueMissed(dose.scheduledAt, dose.snoozeUntil, nowMs)
  );
  if (nextDose) {
    const name = shortName(nextDose.dose.medicationName);
    const when = scheduleLabel(nextDose.time, now);
    messages.push(nextDose.time > nowMs
      ? `Medicine reminder: ${name} is scheduled ${when}.`
      : `${name} was scheduled ${when} and is still unlogged. Check Medicine when you can.`);
  } else if (remainingDoses.length || doses.some(dose => dose.status === 'missed')) {
    messages.push('A scheduled dose has no taken log today. You can review it in Medicine.');
  }

  if (overview.overdueTaskCount > 0) {
    const count = overview.overdueTaskCount;
    messages.push(`You have ${count} overdue ${count === 1 ? 'task' : 'tasks'}. Take a look when you have a moment.`);
  } else {
    const nextTask = overview.upcomingTasks.find(task => task.urgency === 'soon' && task.dueAt !== null);
    if (nextTask && nextTask.dueAt !== null) {
      messages.push(`Task reminder: “${shortName(nextTask.title)}” is due ${scheduleLabel(nextTask.dueAt, now)}.`);
    }
  }

  if (calendarEvent && (calendarEvent.startAt >= nowMs || (calendarEvent.allDay && calendarEvent.endAt > nowMs))) {
    const when = calendarEvent.startAt < nowMs && calendarEvent.allDay
      ? 'today'
      : scheduleLabel(calendarEvent.startAt, now, calendarEvent.allDay);
    messages.push(`On your calendar ${when}: “${shortName(calendarEvent.title)}”.`);
  }

  return messages;
}
