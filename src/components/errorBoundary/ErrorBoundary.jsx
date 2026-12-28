import { Component } from 'react'
import { Button } from '../common/Button'
import { ErrorState } from '../common/States'

/** Keeps a mistake in one part of the page from taking the rest down. */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Part of the page failed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <ErrorState
        title="Something went wrong"
        action={(
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => this.setState({ error: null })}>Try Again</Button>
            <Button kind="secondary" onClick={() => window.location.assign('/')}>Start Over</Button>
          </div>
        )}
      >
        {this.props.message}. This might be a temporary issue.
      </ErrorState>
    )
  }
}
