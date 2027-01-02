#!/usr/bin/env node

'use strict';

const path = require('path');
const { spawnSync } = require('child_process');
const { currentBranch } = require('./assert-cicers-branch');
const { check: checkMissionWorkspace } = require('./mission-workspace');

// Each of these already runs its check unconditionally at module load (or, for
// check-canonical-artifact.js, guards it with `if (require.main === module)`), so running it as
// `node <file>` reproduces exactly the `require(...)` behavior this replaced. Running each as its
// own process lets us show one PASS line by default instead of every check's full detail, while
// still printing the complete original output the moment something actually fails.
const scripts = [
  'check-canonical-artifact.js',
  'test-mission-formatting.js',
  'check-workspace-consistency.js',
  'check-dead-macros.js',
  'test-ci-workflow.js',
  'validate-mission.js',
  'validate-df-regression.js',
  'validate-df-stations.js',
  'test-crew-emergency.js',
  'test-ground-operations-recovery.js',
  'test-multipatient-registry.js',
  'test-crew-patient-visits.js',
  'test-ambulance-shelter.js',
  'test-hoist-cable.js',
  'test-live-patient-transport.js',
  'test-recovery-regressions.js',
  'test-health-symptoms.js',
  'test-user-facing-ascii.js',
  'test-civilian-object-safety.js',
  'test-route-location-integrity.js',
  'test-dispatch-handoff-diagnostics.js',
  'test-ground-ops-diagnostics.js',
  'test-dispatch-archive.js',
  'test-visit-time.js',
  'test-end-of-mission-flow.js',
  'test-condition-rules.js',
  'test-crash-detection.js',
  'test-failure-ladder.js',
  'test-failure-announce.js',
  'test-scene-spacing.js',
  'test-sar-hints-and-missions.js',
  'test-road-routes.js',
  'test-checklist-coverage.js',
  'test-kit-weights.js',
  'test-addon-check.js',
  'test-police-crew-transport.js',
  'test-tester-report-guards.js',
  'test-analyze-hospital-pad.js',
  'test-diagnostic-ring-caps.js',
  'test-stack-audit.js',
  'test-manual-treatment.js',
  'test-route-legacy-fallback.js',
  'test-ambulance-stretcher-returns.js',
  'test-hoist-patient-loading.js',
  'test-hvar-command-compatibility.js',
  'test-aircraft-profile-presets.js',
  'test-radio-context.js',
  'test-voice-texts.js', 'test-effect-object-guards.js',
  'test-packed-stretcher.js',
  'pack-versions.js',
  'ui-texts.js',
  'test-ui-text-width.js',
  'test-tip-ui-names.js',
  'test-custom-hospital-ambulance.js',
  'test-ambulance-wait-policy.js',
  'test-voice-tips.js',
  'test-stuck-help-page.js',
  'test-fuel-hose-watch.js',
  'test-condition-missions.js',
  'test-sar-flag.js',
  'test-heli-rescuer-gate.js',
  'test-heli-rescuer-briefing.js',
  'test-query-nonblocking.js',
  'test-ambulance-additional.js',
  'test-next-dispatch-cooldown.js',
  'test-second-dispatch-flag.js',
  'test-rescuetrack-key-actions.js',
  'test-copilot-message-weights.js', 'test-status-bar.js', 'test-return-to-base-modal.js', 'test-rtb-step-trace.js', 'test-button-trace.js', 'test-custom-injured.js', 'test-ground-return-gate.js', 'test-ambulance-shuttle.js', 'test-assistant-crouch.js', 'test-start-modes.js', 'test-hoist-cable-calls.js', 'test-voice-site-wind-fuel.js', 'test-voice-handover-patient.js', 'test-hoist-drift-monitor.js', 'test-hoist-position-guidance.js', 'test-voice-triage-stall-link.js', 'test-voice-site-orbit-snapshot-link.js', 'test-voice-hoist-precheck-height-debrief.js', 'test-locref-profile-migration.js', 'test-accept-bar-condition.js', 'test-drive-watchdog-generation.js', 'test-ambulance-availability-contract.js',
  'test-hr-skid-choreography.js',
  'test-shared-data.js',
  'test-accident-demographics.js',
  'test-voice-app-fallback.js',
  'test-wav-extension.js',
  'test-comms-uniformity.js',
  'test-session-2026-11-19.js',
  'test-crew-ops-abort.js',
  'test-update-notice.js',
  'test-hoist-return.js',
  'test-flight-report-2026-10-20.js',
  'test-flight-report-2026-10-21.js',
  'test-custom-script.js', 'test-second-dispatch-start.js',
  'test-flight-report-2026-10-23.js',
  'test-destination-modal-text.js',
  'test-halloween.js',
  'test-easter-eggs.js',
  'test-crew-walk-speed.js',
  'test-service-truck.js',
  'test-flight-report-2026-10-24.js',
  'test-hr-scene-block.js',
  'test-speech-bridge.js',
  'test-df-tuning-logic.js',
  'test-global-reset-sync.js',
  'audit-drive-speeds.js',
  'test-heli-rescuer-and-ambulance.js',
  'validate-user-changelog.js',
  'test-workspace-tools.js',
];

const verbose = process.argv.includes('--verbose') || process.env.WORKSPACE_VERBOSE === '1';
const repositoryRoot = path.resolve(__dirname, '..');

console.log(`Workspace branch: ${currentBranch() || '(detached HEAD)'}. Write protection is checked separately.`);
checkMissionWorkspace();

for (const script of scripts) {
  const result = spawnSync(process.execPath, [path.join(__dirname, script)], {
    cwd: repositoryRoot,
    encoding: 'utf8',
  });
  const output = `${result.stdout || ''}${result.stderr || ''}`;
  if (result.status !== 0) {
    process.stdout.write(output);
    const cause = result.status === null ? `signal ${result.signal}` : `exit ${result.status}`;
    console.error(`\n${script}: FAILED (${cause})`);
    process.exit(result.status === null ? 1 : result.status);
  }
  if (verbose) process.stdout.write(output);
  console.log(`${script}: PASS`);
}

console.log('\nWorkspace verification PASS. Run git diff --check separately; runtime HPG/MSFS tests remain required for behavior changes.');
