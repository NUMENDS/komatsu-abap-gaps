sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"zmm/forecast/zui5forecastparam/test/integration/pages/ForecastParametersList.gen",
	"zmm/forecast/zui5forecastparam/test/integration/pages/ForecastParametersObjectPage.gen"
], function (JourneyRunner, ForecastParametersListGenerated, ForecastParametersObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('zmm/forecast/zui5forecastparam') + '/test/flp.html#app-preview',
        pages: {
			onTheForecastParametersListGenerated: ForecastParametersListGenerated,
			onTheForecastParametersObjectPageGenerated: ForecastParametersObjectPageGenerated
        },
        async: true
    });

    return runner;
});

