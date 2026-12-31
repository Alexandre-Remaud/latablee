import { IsWeekStart } from "./is-week-start.decorator"

export class WeekDto {
  @IsWeekStart()
  weekStart: string
}
