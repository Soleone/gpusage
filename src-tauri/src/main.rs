//! The tray, popup and polling live in the webview (src/tray.ts). Rust reads the hardware.

// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;

use nvml_wrapper::{Nvml, enum_wrappers::device::TemperatureSensor, error::NvmlError};
use serde::Serialize;
use sysinfo::System;
use tauri::State;

/// Kept open between polls. CPU load is measured since the previous poll.
struct Hardware {
  nvml: Mutex<Option<Nvml>>,
  system: Mutex<System>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct GpuStats {
  name: String,
  memory_used: u64,
  memory_total: u64,
  load: u32,
  temperature: u32,
  watts: Option<u32>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SystemStats {
  cpu_load: f32,
  memory_used: u64,
  memory_total: u64,
}

// shortcut: reads the first NVIDIA GPU only. Add a picker to the tray menu when a machine has several.
fn read_gpu(nvml: &Nvml) -> Result<GpuStats, NvmlError> {
  let device = nvml.device_by_index(0)?;
  let memory = device.memory_info()?;
  Ok(GpuStats {
    name: device.name()?,
    memory_used: memory.used,
    memory_total: memory.total,
    load: device.utilization_rates()?.gpu,
    temperature: device.temperature(TemperatureSensor::Gpu)?,
    // Many laptop GPUs don't report power.
    watts: device.power_usage().ok().map(|milliwatts| milliwatts / 1000),
  })
}

#[tauri::command(async)]
fn gpu_stats(hardware: State<Hardware>) -> Result<GpuStats, String> {
  let mut nvml = hardware.nvml.lock().unwrap();
  // A driver update breaks the open library, so a failed read drops it and the next poll opens it again.
  let result = match nvml.take() {
    Some(open) => Ok(open),
    None => Nvml::init(),
  }
  .and_then(|open| {
    let stats = read_gpu(&open)?;
    *nvml = Some(open);
    Ok(stats)
  });
  result.map_err(|error| format!("Could not read an NVIDIA GPU: {error}"))
}

#[tauri::command(async)]
fn system_stats(hardware: State<Hardware>) -> SystemStats {
  let mut system = hardware.system.lock().unwrap();
  system.refresh_cpu_usage();
  system.refresh_memory();
  SystemStats {
    cpu_load: system.global_cpu_usage(),
    memory_used: system.used_memory(),
    memory_total: system.total_memory(),
  }
}

#[tauri::command]
fn quit(app: tauri::AppHandle) {
  app.exit(0);
}

fn main() {
  tauri::Builder::default()
    .plugin(tauri_plugin_single_instance::init(|_, _, _| {}))
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_updater::Builder::new().build())
    .manage(Hardware { nvml: Mutex::new(None), system: Mutex::new(System::new().expect("could not open the system counters")) })
    .invoke_handler(tauri::generate_handler![gpu_stats, system_stats, quit])
    .run(tauri::generate_context!())
    .expect("error while running GPUsage");
}
