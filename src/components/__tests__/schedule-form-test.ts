import { DEFAULT_SCHEDULE_FORM, validateScheduleForm } from '@/components/schedule-form';

describe('validateScheduleForm', () => {
  test('requires a name', () => {
    expect(validateScheduleForm({ ...DEFAULT_SCHEDULE_FORM, name: '   ' })).toBe(
      'Give this schedule a name.'
    );
  });

  test('requires at least one day', () => {
    expect(validateScheduleForm({ ...DEFAULT_SCHEDULE_FORM, name: 'Work', days: [] })).toBe(
      'Pick at least one day.'
    );
  });

  test('accepts a valid form', () => {
    expect(validateScheduleForm({ ...DEFAULT_SCHEDULE_FORM, name: 'Work' })).toBeNull();
  });
});
