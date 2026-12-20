import { TestBed } from '@angular/core/testing';

import { SnowService } from './snow.service';

describe('SnowService', () => {
  it('adds snowflakes to the page and removes them when destroyed', () => {
    TestBed.configureTestingModule({ providers: [SnowService] });
    TestBed.inject(SnowService);

    expect(document.querySelectorAll('.snowflake').length).toBeGreaterThan(0);

    TestBed.resetTestingModule();

    expect(document.querySelectorAll('.snowflake').length).toBe(0);
  });
});
