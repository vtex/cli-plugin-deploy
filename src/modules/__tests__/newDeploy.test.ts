import newDeploy from '../newDeploy'

const mockPatch = jest.fn()

jest.mock('vtex', () => ({
  createRegistryClient: () => ({
    http: { patch: mockPatch },
    validateApp: jest.fn(),
  }),
  parseLocator: () => ({ vendor: 'acme', name: 'app', version: '1.0.0' }),
  logger: { debug: jest.fn(), info: jest.fn(), error: jest.fn() },
  ManifestEditor: {},
  ManifestValidator: { validateApp: (app: string) => app },
  promptConfirm: () => Promise.resolve(true),
  SessionManager: { getSingleton: () => ({ account: 'acme', workspace: 'master', token: 'token' }) },
  returnToPreviousAccount: jest.fn(),
  switchAccount: jest.fn(),
}))

describe('newDeploy', () => {
  beforeEach(() => mockPatch.mockReset())

  it.each([true, false])('sends ignoreWaitPeriod=%s to the registry', async (force) => {
    await newDeploy('acme.app@1.0.0', { yes: true, force })

    expect(mockPatch).toHaveBeenCalledWith(
      '/registry/acme.app/1.0.0',
      { patchState: 'validate' },
      { params: { ignoreWaitPeriod: force }, metric: 'registry-validate' }
    )
  })
})
