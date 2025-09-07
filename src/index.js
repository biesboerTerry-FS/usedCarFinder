import "./styles/styles.scss";

class CarFinder {
	constructor() {
		this.carData = null;
		this.elements = {
			year: document.getElementById("year"),
			make: document.getElementById("make"),
			model: document.getElementById("model"),
			yearGroup: document.getElementById("yearGroup"),
			makeGroup: document.getElementById("makeGroup"),
			modelGroup: document.getElementById("modelGroup"),
		};

		this.init();
	}

	async init() {
		await this.loadCarData();
		this.populateYears();
		this.eventListeners();
	}

	async loadCarData() {
		try {
			const data = await import("../assets/car-dataset.json");
			this.carData = data.default || data;
			console.log("Car data loaded:", this.carData);
			console.log("First car object:", this.carData[0]);
			console.log("Second car object:", this.carData[1]);
			console.log("Third car object:", this.carData[2]);
		} catch (error) {
			console.error("Error loading car data:", error);
		}
	}

	populateYears() {
		if (!this.carData || !Array.isArray(this.carData)) {
			console.error("Car data is not loaded properly or is not an array");
			return;
		}

		const years = new Set();

		this.carData.forEach((car) => {
			const yearValue = car.year || car.Year || car.yr || car.model_year;
			if (yearValue && !isNaN(yearValue) && parseInt(yearValue) >= 1950) {
				years.add(parseInt(yearValue));
			}
		});

		const sortedYears = Array.from(years).sort((a, b) => b - a);
		console.log("Available years:", sortedYears);

		this.elements.year.innerHTML = '<option value="">Vehicle Year</option>';
		sortedYears.forEach((year) => {
			const option = document.createElement("option");
			option.value = year.toString();
			option.textContent = year.toString();
			this.elements.year.appendChild(option);
		});
	}

	eventListeners() {
		this.elements.year.addEventListener("change", (e) =>
			this.handleYearChange(e)
		);
		this.elements.make.addEventListener("change", (e) =>
			this.handleMakeChange(e)
		);
		this.elements.model.addEventListener("change", (e) =>
			this.handleModelChange(e)
		);
	}

	handleYearChange(e) {
		const year = e.target.value;

		if (year) {
			this.enableDropdown("make");
			this.populateMakes(year);
			this.resetDropdown("model", "Vehicle Model");
		} else {
			this.resetDropdown("make", "Vehicle Make");
			this.resetDropdown("model", "Vehicle Model");
		}
	}

	handleMakeChange(e) {
		const make = e.target.value;
		const year = this.elements.year.value;

		if (make && year) {
			this.enableDropdown("model");
			this.populateModels(make, year);
		} else {
			this.resetDropdown("model", "Vehicle Model");
		}
	}

	handleModelChange(e) {
		const model = e.target.value;

		if (model) {
			const selection = {
				year: this.elements.year.value,
				make: this.elements.make.value,
				model: this.elements.model.value,
			};

			console.log("Vehicle Selection:", selection);
			this.onSelectionComplete(selection);
		}
	}

	enableDropdown(type) {
		const group = this.elements[`${type}Group`];
		const select = this.elements[type];

		group.classList.remove("disabled");
		group.classList.add("active");
		select.disabled = false;
	}

	disableDropdown(type) {
		const group = this.elements[`${type}Group`];
		const select = this.elements[type];

		group.classList.remove("active");
		group.classList.add("disabled");
		select.disabled = true;
	}

	resetDropdown(type, placeholder) {
		this.disableDropdown(type);
		this.elements[
			type
		].innerHTML = `<option value="">${placeholder}</option>`;
	}

	async populateMakes(selectedYear) {
		const makeGroup = this.elements.makeGroup;
		const makeSelect = this.elements.make;

		makeGroup.classList.add("loading");

		makeSelect.innerHTML = '<option value="">Vehicle Make</option>';
		console.log("Looking for makes for year:", selectedYear);

		const makes = new Set();
		let matchingCars = 0;

		this.carData.forEach((car) => {
			// Try different possible property names
			const yearValue = car.year || car.Year || car.yr || car.model_year;
			const makeValue =
				car.make ||
				car.Make ||
				car.manufacturer ||
				car.Manufacturer ||
				car.brand ||
				car.Brand;

			if (yearValue && parseInt(yearValue) === parseInt(selectedYear)) {
				matchingCars++;
				if (makeValue) {
					makes.add(makeValue);
				}
			}
		});

		console.log(`Found ${matchingCars} cars for year ${selectedYear}`);
		console.log("Available makes:", Array.from(makes));

		// Sort makes alphabetically
		const sortedMakes = Array.from(makes).sort();

		sortedMakes.forEach((make) => {
			const option = document.createElement("option");
			option.value = make;
			option.textContent = make;
			makeSelect.appendChild(option);
		});

		makeGroup.classList.remove("loading");
	}

	async populateModels(selectedMake, selectedYear) {
		const modelGroup = this.elements.modelGroup;
		const modelSelect = this.elements.model;

		modelGroup.classList.add("loading");
		await this.delay(500);

		modelSelect.innerHTML = '<option value="">Vehicle Model</option>';
		console.log("Looking for models for:", selectedMake, selectedYear);

		const models = new Set();
		let matchingCars = 0;

		this.carData.forEach((car) => {
			const yearValue = car.year || car.Year || car.yr || car.model_year;
			const makeValue =
				car.make ||
				car.Make ||
				car.manufacturer ||
				car.Manufacturer ||
				car.brand ||
				car.Brand;
			const modelValue = car.model || car.Model || car.model_name;

			if (
				yearValue &&
				parseInt(yearValue) === parseInt(selectedYear) &&
				makeValue === selectedMake
			) {
				matchingCars++;
				if (modelValue) {
					models.add(modelValue);
				}
			}
		});

		const sortedModels = Array.from(models).sort();

		sortedModels.forEach((model) => {
			const option = document.createElement("option");
			option.value = model;
			option.textContent = model;
			modelSelect.appendChild(option);
		});
		modelGroup.classList.remove("loading");
	}

	onSelectionComplete(selection) {
		console.log("Selection complete! Ready to search for:", selection);

		const event = new CustomEvent("vehicleSelected", {
			detail: selection,
		});
		document.dispatchEvent(event);
	}

	delay(ms) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}
}

function getLowestYear(cars) {
	return cars.reduce(
		(min, car) => (car.year < min ? car.year : min),
		cars[0].year
	);
	console.log(getLowestYear);
}

document.addEventListener("DOMContentLoaded", () => {
	const carFinder = new CarFinder();
});
