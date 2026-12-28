import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import '@/i18n'
import { SampleBadge, SampleScope } from '@/components/ui/SampleBadge'

const NOTICE = /Everything listed here is sample data/

function renderScope(items: { sample?: boolean }[]) {
  render(
    <SampleScope items={items}>
      {items.map((i, n) => (
        <SampleBadge key={n} sample={i.sample} />
      ))}
    </SampleScope>,
  )
}

test('all samples: one notice, no badge on each record', () => {
  renderScope([{ sample: true }, { sample: true }])
  expect(screen.getAllByText(NOTICE)).toHaveLength(1)
  expect(screen.queryByText('Sample data')).not.toBeInTheDocument()
})

test('a real record in the list: no notice, badges on the samples only', () => {
  renderScope([{ sample: true }, {}, { sample: true }])
  expect(screen.queryByText(NOTICE)).not.toBeInTheDocument()
  expect(screen.getAllByText('Sample data')).toHaveLength(2)
})

test('nothing to announce for real or missing records', () => {
  renderScope([])
  expect(screen.queryByText(NOTICE)).not.toBeInTheDocument()
})
