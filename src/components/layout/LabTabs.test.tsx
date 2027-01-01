import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import type { LabTopic } from '../../labs/LabDefinition';
import { fakeView } from '../../test/fakeLab';
import { LabTabs } from './LabTabs';

const color = { dark: '#f2d16b', light: '#8a6a00' };
const map: LabTopic = { id: 'map', title: 'Map', railLabel: 'Map', color, views: [fakeView('scope', 'Course map'), fakeView('skills', 'Exam skills'), fakeView('terms', 'Key terms'), fakeView('exam', 'Exam set')] };
const lesson: LabTopic = { id: 'waves', title: 'Waves', railLabel: 'Waves', color, views: [fakeView('intro', 'Foundations'), fakeView('exam', 'Exam questions')] };

const renderTabs = (topic: LabTopic) =>
  render(
    <MemoryRouter>
      <LabTabs topicPath={`/y12/waves/${topic.id}`} label="Views" topics={[map, lesson]} topic={topic} activeViewId={topic.views[0].id} />
    </MemoryRouter>,
  );

it('groups the course map revision tabs under For the exam and keeps their numbers from the tab order', () => {
  renderTabs(map);

  const examGroup = screen.getByRole('group', { name: 'For the exam' });
  expect(within(examGroup).getAllByRole('link').map((link) => link.textContent)).toEqual(['0.2 Exam skills', '0.4 Exam set']);
  expect(screen.getByRole('link', { name: '0.3 Key terms' })).toHaveAttribute('href', '/y12/waves/map/terms');
});

it('does not group the tabs of a lesson topic', () => {
  renderTabs(lesson);

  expect(screen.queryByRole('group')).toBeNull();
  expect(screen.getAllByRole('link')).toHaveLength(2);
});
