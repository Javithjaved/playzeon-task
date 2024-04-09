import { Icon } from "@iconify/react";
import React, { Fragment, useContext, useEffect, useState,useRef } from "react";
import { Alert, Badge, Button, Col, Container, FloatingLabel, Form, Offcanvas, Placeholder, Row, Spinner } from "react-bootstrap";
import { BookingType, Facilities, FrequencyWeeks } from '../utils/data.tsx';
import 'react-datepicker/dist/react-datepicker.css';
import { eachDayOfInterval, getDay } from 'date-fns';
import axios from "axios";
import { Calendar, Views, momentLocalizer } from 'react-big-calendar';
import "react-big-calendar/lib/css/react-big-calendar.css"
import ReservationTable from "../components/Table.tsx";
import moment from 'moment-timezone';
import PlayerTable from "../components/PlayerTable.tsx";
import { userdate } from "../Context/Context.tsx";
import * as formik from 'formik';
import * as yup from 'yup';
import swal from 'sweetalert';
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import 'react-loading-skeleton/dist/skeleton.css'

interface userData {
    data: string;
    setData: React.Dispatch<React.SetStateAction<string>>;
    bookingType: string;
    setBookingType: React.Dispatch<React.SetStateAction<string>>;
    showFrequency: string;
    setShowFrequency: React.Dispatch<React.SetStateAction<string>>;
    timevalue: string;
    setTimeValue: React.Dispatch<React.SetStateAction<[]>>;
    timeset: string;
    settimeSet: React.Dispatch<React.SetStateAction<string>>;
    showSelect: string;
    setShowSelect: React.Dispatch<React.SetStateAction<string>>;
    playerData: string;
    setPlayerData: React.Dispatch<React.SetStateAction<string>>;
    playerDatas: any;
    setPlayerDatas: React.Dispatch<React.SetStateAction<any>>;
    playerDataList: object;
    setPlayerDataList: React.Dispatch<React.SetStateAction<object>>;
    playerAllData: object;
    setPlayerAllData: React.Dispatch<React.SetStateAction<object>>;
    showDataCalendar: String;
    setShowDataCalendar: React.Dispatch<React.SetStateAction<string>>
}

const Reservation: React.FC<userData> = ({ data, setData, showDataCalendar, setShowDataCalendar, bookingType, setBookingType, showFrequency, setShowFrequency, setShowSelect, timevalue, setTimeValue, timeset, settimeSet, titleName, addTitleName, setPlayerDatas, playerDatas, playerDataList, setPlayerDataList, playerAllData, setPlayerAllData, handleShowCalendardata, handleCloseCalendardata }) => {
    const { Formik } = formik;
    const { setPricingRule, setPricingCost, pricingCost, facilitylist, costPricingValues, setCostPricingValues, pricingRule } = useContext(userdate);
    const Booking = BookingType;
    const weeks = FrequencyWeeks;
    const [currentDate, setCurrentDate] = useState(moment());
    const baseurl = process.env.REACT_APP_BASEURL;
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [userdata, setUserDate] = useState([])
    const [pricingRules, setPricingRules] = useState([]);
    const centerids = localStorage.getItem("CurrentCenterId");
    const [Bookingshow, setBookingShow] = useState(false);
    const [bookingPreview, setbookingPreview] = useState(false);
    const handleShowPreview = () => {
        setbookingPreview(true);
    }
    const handleClosePreview = () => {
        setbookingPreview(false);
    }

    const [selectedFacility, setSelectedFacility] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [tableShow, setTableShow] = useState(false);
    const [show, setShow] = useState(false);
    // const [facilitiesListData, setFacilitiesListData] = useState([]);
    const [facilitiesListData, setFacilitiesListData] = useState([{ id: 'all', name: 'All Courts' }]);
    const [daysCheck, setDaysCheck] = useState([]);
    const [isEditable, setIsEditable] = useState(true);
    const [buttonText, setButtonText] = useState('Save');
    const [addPlayers, setAddPlayers] = useState(false);
    const [tableValuesShow, setTableValuesShow] = useState(false);
    const [isNameDisclosureChecked, setIsNameDisclosureChecked] = useState(false);
    const [playerSuccessfully, setPlayerSuccessfully] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingPricingRule, setLoadingPricingRule] = useState(false);
    const [playerShow, setPlayerShow] = useState(false);
    const [playerEditData, setPlayerEditData] = useState();
    const [Facilitie, setFacilitie] = useState("");
    const [calendarSpinner, setCalendarSpinner] = useState(true)
    const [calendarValue, setCalendarValue] = useState([])

    // const searchApiAllCourt = "77552,97557,79351,113257,79352,123901,69455";
    const handleFacilitieChange = (event) => {
        setFacilitie(event.target.value);
    }
    console.log(Facilitie, "fac");
    const [edit, setEdit] = useState({
        check: false,
        index: "",
    })
    const formattedStartDate = timevalue.startdate && data.starttime ? moment(`${timevalue.startdate} ${data.starttime}`).format("MMMM D, YYYY h:mm A") : "";
    const formattedEndDate = timeset.enddate && data.endtime ? moment(`${timeset.enddate} ${data.endtime}`).format("MMMM D, YYYY h:mm A") : "";
    const StartDate = moment.utc(`${timevalue.startdate} ${data.starttime}`).format();
    const EndDate = moment.utc(`${timeset.enddate} ${data.endtime}`).format();
    const schema = yup.object().shape({
        FirstName: yup.string().required(),
        LastName: yup.string().required(),
        Mobile: yup.string()
            .matches(/^[0-9]+$/, 'Mobile must contain only numbers')
            .max(10, 'Mobile number must not exceed 10 digits')
            .required(),
        EmailAddress: yup.string().email('Invalid email format').required(),
        facility: yup.string().required(),
        pricingRule: yup.string().required(),
        facilityId: yup.string(),
    });
    const schema1 = yup.object().shape({
        FirstName: yup.string().required("FirstName is a required field"),
        LastName: yup.string().required("LastName is a required field"),
        facility: yup.string().required("facility is a required field"),
        pricingRule: yup.string().required("pricingRule is a required field"),
    });

    const handleShowPlayer = () => {
        setEdit(!edit.check);
        setPlayerShow(true);
    };
    const handleClosePlayer = () => {
        setPlayerShow(false);
        setPlayerSuccessfully(false)
    };
    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const handleNameDisclosure = (e: { target: { checked: Boolean; }; }) => {
        const isChecked = e.target.checked;
        setIsNameDisclosureChecked(isChecked);
        if (isChecked) {
            setPlayerDataList({
                ...playerDataList,
                FirstName: '',
                LastName: '',
                isNameDisclosureChecked: true,
                dis: ''
            });
        } else {
            setPlayerDataList({
                ...playerDataList,
                FirstName: '',
                LastName: '',
                isNameDisclosureChecked: false,
                dis: ''
            });
        }
    };
    const [array, setArray] = useState(new Set());
    const pricingRuleIds = useRef<string[]>([]);
    const handleFormikSubmit = (values) => {
        if (buttonText === 'Save') {
            setButtonText('Edit');
            setIsEditable(false);
            setAddPlayers(true);
            setTableShow(true);
            setPlayerAllData(values);
            pricingRuleIds.current.push(values.pricingRuleId);
            CostByPricing(values);
        } else {
            setButtonText('Save');
            setIsEditable(true);
        }
        
    };
    console.log(array,"array");
    

    const handleSubmitPlayerList = (values: { FirstName: String; LastName: String; facility: String; cost: number; isChecked1: boolean; }) => {
        if (!edit.check) {
            setTableValuesShow(true);
            setPlayerShow(true);
            setPlayerSuccessfully(true);
            const updatedPlayerData = { ...values, cost: pricingCost };
            setPlayerDatas((prevPlayerDatas) => [...prevPlayerDatas, updatedPlayerData]);
            setArray(prevArray => {
                const newArray = new Set(prevArray);
                if (!newArray.has(values.pricingRuleId)) {
                    newArray.add(values.pricingRuleId);
                }
                return newArray;
            });
            CostByPricing(values);
            pricingRuleIds.current.push(values.pricingRuleId);
        } else {
            const updatedPlayerDatas = [...playerDatas];
            updatedPlayerDatas[edit.index] = {
                ...values,
                FirstName: isNameDisclosureChecked ? "Name not disclosed" : values.FirstName,
                LastName: isNameDisclosureChecked ? "Name not disclosed" : values.LastName,
                cost: pricingCost
            };
            setArray(prevArray => {
                const newArray = new Set(prevArray);
                if (!newArray.has(values.pricingRuleId)) {
                    newArray.add(values.pricingRuleId);
                }
                return newArray;
            });
            CostByPricing(values);
            pricingRuleIds.current.push(values.pricingRuleId);
            setPlayerDatas(updatedPlayerDatas);
            setPlayerSuccessfully(true);
        }
        console.log(values,"values");
        
    };
    
    
    console.log(array, "arr");

    const [SpinnerShow, setSpinnerShow] = useState(false);
    const handleBookingClose = () => setBookingShow(false);
    const handleBookingShow = () => {
        setSpinnerShow(true);
        setTimeout(() => {
            setBookingShow(true);
            setSpinnerShow(false)
        }, 3000);
    }
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setData({ ...data, [e.target.name]: e.target.value });
    }
    console.log(data, "data");
    const givenDate = moment(data.date);
    const nowDate = data.date ? moment(`${data.date}T${new Date().toLocaleTimeString()}Z`).utc() : moment();
    console.log(nowDate, "nowdate");
    const StartDateApi = nowDate.isValid() ? nowDate.startOf('day').toISOString() : new Date().toISOString();
    const endDateApi = nowDate.isValid() ? nowDate.endOf('day').toISOString() : new Date().toISOString();
    const handleBookingTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setBookingType(e.target.value);
        if (e.target.value === "false") {
            setShowFrequency(false);
            setShowSelect(false);
        }
        else {
            setShowFrequency(true);
            setShow(true);
        }
    };
    const handleChangeRule = (e: React.ChangeEvent<HTMLInputElement>, rule: never) => {
        setPricingRule(e.target.value)
        setPricingCost(rule.pricingRule.cost)
        // setPricingRuleId(rule.pricingRule.id);
    }
    const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const startDateValue = e.target.value;
        setTimeValue({ ...timevalue, startdate: startDateValue });
        setStartDate(new Date(e.target.value));
        if (bookingType === "false") {
            settimeSet({ ...timeset, enddate: startDateValue });
        }
    }

    const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        settimeSet({ ...timeset, enddate: e.target.value });
        setEndDate(new Date(e.target.value));
    }
    const [error, setError] = useState(null);

    const Check = () => {
        setLoading(true);
        axios({
            method: "get",
            url: `${baseurl}/api/v1/facility/getAvailability?centerId.equals=${centerids}&sportId.equals=${selectFacilityId}&startTime=${StartDate}&endTime=${EndDate}&isMultiple=${bookingType}&days=${formattedDays}`,
        })
            .then(res => {
                const mappedData = res.data.map((item: { title: any; }) => {
                    return {
                        ...item,
                        name: item.title
                    };
                });
                setShowForm(true);
                setError(null);
            })
            .catch(err => {
                if (err.response && err.response.data && err.response.data.message) {
                    setError(err.response.data.message);
                } else if (err.message) {
                    setError(err.message);
                } else {
                    setError("An error occurred while fetching data.");
                }
                console.error(err);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const formattedDays = daysCheck.map(day => moment().day(day).format('dddd'));
    const Reservationfacilitytype = () => {
        axios({
            method: "get",
            url: `${baseurl}/api/v1/sport-photos`,
        })
            .then(res => {
                const sports = res.data;
                setUserDate(sports);
            })
            .catch(err => {
                console.log(err);
            });
    }
    console.log(userdata,"id");
    
    useEffect(() => {
        Reservationfacilitytype();
    }, [])
    const centerid = () => {
        axios({
            method: "get",
            url: `${baseurl}/api/v1/centers/${centerids}`,
        })
            .then(res => {
                console.log(res);
            })
            .catch(err => {
                console.log(err);
            })
    }
    const [selectFacilityId, setSelectFacilityId] = useState(1);
    const handleSelectChange = (e) => {
        const selectedValue = e.target.value;
        setSelectFacilityId(selectedValue);
        setSelectedFacility(e?.target.selectedOptions[0].label);
    };
    console.log(selectFacilityId, Facilitie, "selectid");
    const fetchFacilities = (selectFacilityId) => {
        axios.get(`${baseurl}/api/v1/facilities?sportId.equals=${selectFacilityId}&centerId.equals=${centerids}`)
            .then(response => {
                const facilitiesData = Object.keys(response.data).flatMap(key =>
                    response.data[key].map((facility) => ({
                        id: facility.id,
                        name: facility.name
                    }))
                );
                setFacilitiesListData(facilitiesData);
            })
            .catch(error => {
                console.error("Error fetching facilities:", error);
            });
    };
    useEffect(() => {
        fetchFacilities(selectFacilityId);
    }, [selectFacilityId]);

    const account = async () => {
        try {
            const response = await axios.get(`${baseurl}/api/account`);
            const authorities = response.data.authorities;
            localStorage.getItem('authorities', JSON.stringify(authorities));
        } catch (err) {
            console.log(err);
        }
    };
    const renderDaysOfWeek = (startDate, endDate, daysCheck, setDaysCheck, handleCheck) => {
        const daysBetween = eachDayOfInterval({ start: startDate, end: endDate });
        const dayCounts = {};
        const days = ['Sun', 'Mon', 'Tues', 'Wed', 'Thu', 'Fri', 'Sat'];
        daysBetween.forEach(day => {
            const dayIndex = getDay(day);
            const dayOfWeek = days[dayIndex];
            if (!dayCounts[dayOfWeek]) {
                dayCounts[dayOfWeek] = 0;
            } else {
                dayCounts[dayOfWeek]++;
            }
        });

        return (
            <div className="d-flex">
                {Object.keys(dayCounts).map(day => (
                    <Form.Check
                        key={day}
                        inline
                        label={`${day}`}
                        value={days.indexOf(day)}
                        name="day"
                        onChange={(e) => handleCheck(e, daysCheck, setDaysCheck)}
                        checked={daysCheck.includes(days.indexOf(day))}
                    />
                ))}
            </div>
        );
    };
    const handleCheck = (e: { target: { value: string; }; }, daysCheck: number[], setDaysCheck: { (value: React.SetStateAction<never[]>): void; (arg0: any[]): void; }) => {
        const checkedValue = parseInt(e.target.value);
        if (daysCheck.includes(checkedValue)) {
            const updatedDays = daysCheck.filter(day => day !== checkedValue);
            setDaysCheck(updatedDays);
        } else {
            setDaysCheck([...daysCheck, checkedValue]);
        }
    };
    useEffect(() => {
        const fetchData = async () => {
            await account();
            if (centerids) {
                Reservationfacilitytype();
                centerid();
            }
        };
        fetchData(); localStorage.getItem("orgId")
    }, []);
    useEffect(() => {
        async function fetchData() {
            localStorage.getItem("orgId")
        } localStorage.getItem("orgId")
        fetchData();
    }, []);
    const localizer = momentLocalizer(moment);
    const [eventsDatalist, setEventDataList] = useState([])
    const [events, setevents] = useState([]);
    const pricingrule = (facilityIds) => {
        console.log(facilityIds, "id");
        setLoadingPricingRule(true);
        axios({
            method: "get",
            url: `${baseurl}/api/v1/pricing-rules?centerId=${centerids}&facilityIds=${facilityIds}`
        })
            .then(res => {
                setPricingRules(res.data);
                const mappedData = res.data.map(item => {
                    return {
                        ...item,
                        facilityId: item.facility.id,
                    };
                });
           
            })
            .catch(err => {
                console.log(err);
            })
            .finally(() => {
                setLoadingPricingRule(false);
            });
    };
    console.log(pricingRuleIds.current,"current");
    
    const CostByPricing = (values: object) => {
        console.log(values.pricingRuleId,array, "pricingid");
        axios({
            method: "get",
            url: `${baseurl}/api/v1/costByPricingRule?ids=${pricingRuleIds.current}&startTime=${StartDate}&endTime=${EndDate}&isMultiple=${bookingType}&daysList=${bookingType === "true" ? daysCheck.map(day => day + 1) : formattedDays}`
        })
            .then(res => {
                const CostbyPricing = res.data;
                setCostPricingValues(CostbyPricing);
            })
            .catch(err => { console.log(err); });
    }
    const FootBall = " 72101,78351";
    const searchApiAllCourt = "77552,97557,79351,113257,79352,123901,69455";
    const SearchApi = () => {
        setCalendarSpinner(true);
        axios.get(`${baseurl}/api/v1/reservations?centerId.equals=${centerids}&start.greaterThanOrEqual=${StartDateApi === "Invalid date" ? new Date() : StartDateApi}&end.lessThanOrEqual=${endDateApi}&Id.in=${Facilitie === "All Court" ? searchApiAllCourt : Facilitie ? Facilitie == "All Court" ?FootBall  :  Facilitie: searchApiAllCourt}`)
            .then(res => {
                const searchApires = res.data.myresources;
                const searchEvents = res.data.events;
                setEventDataList(searchApires);
                if (Array.isArray(searchEvents)) {
                    const eventdata = searchEvents.map(eventItem => ({
                        resourceId: eventItem.resourceId,
                        title: eventItem.reservation.title,
                        bgColor: eventItem.reservation.bgColour,
                        firstName: eventItem.reservation.booking.firstName,
                        lastName: eventItem.reservation.booking.lastName,
                        reservationNumber: eventItem.reservation.booking.reservationNumber,
                        total: eventItem.reservation.booking.total,
                        bookingStatus: eventItem.reservation.booking.bookingStatus,
                        startTime: eventItem.reservation.booking.startTime,
                        endTime: eventItem.reservation.booking.endTime,
                        ratePerSession: eventItem.reservation.ratePerSession,
                        createdAt: eventItem.reservation.booking.createdAt,
                        paymentStatus: eventItem.reservation.booking.paymentStatus,
                        facilityTitle: eventItem.reservation.facility.title,
                        bookingSource: eventItem.reservation.booking.bookingSource,
                        start: moment(eventItem.start).tz(res?.data?.timezone?.name).utc()._d,
                        end: moment(eventItem.end).tz(res?.data?.timezone?.name).utc()._d,
                    }));
                    setevents(eventdata);
                    console.log(events, "event"); 
                }
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setCalendarSpinner(false);
            });
    };
    

    useEffect(() => {
        setTimeout(() => {
            SearchApi()
        }, 3000)
    }, []);
    useEffect(()=>{
        setTimeout(() => {
            handleNavigate();
        }, 2000);
    },[])
    const handleproccedtoBook = () => {
        const reservations = {
            start: StartDate,
            end: EndDate,
            "reservation": {
                "desc": "Test description",
                "type": data.Booking,
                "notes": data.notes,
                "title": `${selectedFacility} - ${playerAllData?.LastName}`,
                "bgColour": `#ffff`,
                "isCancelled": false,
                "booking": {
                    "firstName": playerAllData?.FirstName,
                    "lastName": playerAllData?.LastName,
                    "email": playerAllData?.EmailAddress,
                    "phoneNumber": playerAllData?.Mobile,
                    "facilityId": playerAllData.facilityId,
                    "facilityName": selectedFacility,
                    "pricingRuleName": playerAllData.pricingRule,
                    "pricingRule": playerAllData.pricingRuleId,
                    "price": pricingCost,
                    "bookingSource": "Card",
                    "bookingStatus": "PENDING",
                    "createdAt": "2023-11-29T05:56:44.171333Z",
                    "createdBy": "303ebb60-7de0-4088-95bd-07052e722417",
                    "paymentStatus": "CREATED",
                    "rateplan": "3",
                    "reservationNumber": "PYRE001530",
                    "total": "270",
                    "updatedAt": "2023-12-26T10:19:18.785Z",
                    "updatedBy": "303ebb60-7de0-4088-95bd-07052e722417"
                }
            },
            "day": [],
            "isSingleBooking": bookingType === "Single booking" ? "Multiple Booking" : "Single booking",
            "facilityPricingDTO": {
                "facility": {
                    "id": playerAllData.facilityId
                },
                "pricingRule": {
                    "id": playerAllData.pricingRuleId
                }
            },

            reservationPlayers:
                playerDatas.map((player) => {
                    return {
                        firstName: player?.FirstName,
                        "lastName": player?.LastName,
                        sameAsPrimary: player.sameAsPrimary === true ? true : false,
                        ...(player.sameAsPrimary === false && {
                            facility: { id: player?.facilityId },
                            pricingRule: { id: player?.pricingRuleId }
                        })
                    }
                })
        }
        swal({
            icon: 'success',
            title: 'Success!',
            text: 'Successfully Booked your Center!!',
            showConfirmButton: true,
            confirmButtonText: 'Okay',
            closeOnClickOutside: false
        }).then(() => {
            setTimeout(() => {
                axios({
                    method: "post",
                    url: `${baseurl}/api/v1/reservations`,
                    data: reservations,

                })
                    .then(res => {
                        console.log(res);
                        window.location.href = "/reservation";
                    })
                    .catch(err => {
                        console.log(err);
                    });
            }, 2000);
        });
    };

    const handleEventClick = (event: any) => {
        handleShowCalendardata();
        setCalendarValue(event);
    };
    const handleNavigate = (date, view, action) => {
        console.log('handleNavigate triggered with:', date, view, action);
        let newDate;
        let endDate;
        if (action === 'PREV') {
            newDate = moment(date).subtract(1, 'days');
        } else if (action === 'NEXT') {
            newDate = moment(date).add(1, 'days');
            endDate =moment(date).add(1,"days");
        } else {
            newDate = moment(); 
        }
        const NavigatestartDate=moment(newDate).utc().format();
        const NavigateEndDate=moment(newDate).add(1,"days").utc().format();
        console.log(NavigatestartDate,NavigateEndDate,"start");
        setCurrentDate(newDate);
        axios.get(`${baseurl}/api/v1/reservations?centerId.equals=${centerids}&start.greaterThanOrEqual=${NavigatestartDate}&end.lessThanOrEqual=${NavigateEndDate}&Id.in=${Facilitie === "All Court" ?Facilitie  :  searchApiAllCourt}`)
            .then(response => {
                console.log('API Response:', response.data);
            })
            .catch(error => {
                console.error('API Error:', error);
            });
    };
    return (
        <Container>
            <Row>
                <Col xs={12} className="backgroundcolor overflow-hidden">

                    <div className="bg-white rounded-3 p-2">
                        <Row >
                            <Col xs={8} md={9} className="d-md-flex justify-content-between " >
                                <div className="me-sm-3"> <Icon icon="akar-icons:box" className="iconcolor me-1 " /> <span>Player/Not Paid</span></div>
                                <div className="me-sm-3"><Icon icon="akar-icons:box" className="iconcoach me-1" /><span>Coach</span></div>
                                <div className="me-sm-3"><Icon icon="akar-icons:box" className="iconadmin me-1" /><span>Admin</span></div>
                                <div className="me-sm-3"><Icon icon="akar-icons:box" className="iconmaintenance me-1" /><span>Maintenance</span></div>
                                <div className="me-sm-3"><Icon icon="akar-icons:box" className="icontournament me-1" /><span>Tournament</span></div>
                                <div className="me-sm-3"><Icon icon="akar-icons:box" className="iconPlayer me-1" /><span>Player/Paid</span></div></Col>
                            <Col xs={4} md={3} ><p className="fw-medium text-end me-3 "> Booking schedules</p></Col>
                        </Row>
                        <hr></hr>
                        <Row>
                            <div className="d-md-flex">
                                <Col md={2} lg={2} xl={3}>
                                    <Form.Label>Facility type <span className="text-danger"> * </span></Form.Label>
                                    <Form.Select className="form-control mt-2" name="Facility" onChange={handleSelectChange}>
                                        {userdata.map((title, index) => (
                                            <option key={index} value={title.sport.id} >{title.title}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col md={2} lg={2} xl={3} className="ms-lg-2 ms-md-2">
                                    <Form.Label>Facilities <span className="text-danger"> *</span></Form.Label>
                                    <Form.Select className="form-control mt-2 ms-md-2 mx-0" name="Facilitie" onChange={handleFacilitieChange}>
                                        <option  >All Court</option>
                                        {facilitiesListData.map((facility, index) => (
                                            <option key={index} value={facility.id} >{facility.name}</option>
                                        ))}
                                    </Form.Select>
                                </Col>
                                <Col md={2} lg={2} xl={2} className="mt-2 ms-lg-4 ms-md-4 mt-2 ms-lg-4 ms-md-4 ">
                                    <Form.Group controlId="formBasicEmail">
                                        <Form.Label>Date </Form.Label>
                                        <Form.Control type="date" name="date" value={data.date} onChange={(e) => handleChange(e)} />
                                    </Form.Group>
                                </Col>
                                <div className="w-100">
                                    <Row>
                                        <Col>
                                            <Form.Label className="mt-1">&nbsp;</Form.Label>
                                            <Button className="d-block p-lg-2 ms-md-2" onClick={SearchApi}><Icon icon="material-symbols:search" /><span>Search</span></Button>
                                        </Col>
                                        <Col>
                                            <Form.Label className="mt-1">&nbsp;</Form.Label>
                                            <Button className="d-block ms-4 " variant="danger" onClick={handleShow}><span >Add a Booking</span></Button>
                                        </Col>
                                    </Row>
                                </div>
                            </div>
                        </Row>

                        <hr></hr>
                        <div>
                            <Row>
                                <Fragment>
                                    <div style={{ height: 500 }}>
                                        {calendarSpinner ?
                                            <SkeletonTheme baseColor="#ffffff" highlightColor="#d9d9d9">
                                                <p>
                                                    <Skeleton count={1} height={500} width={2000} />
                                                </p>
                                            </SkeletonTheme>
                                            :
                                       

                                            <Calendar
                                                localizer={localizer}
                                                startAccessor="start"
                                                endAccessor="end"
                                                views={['day', 'week', 'month']}
                                                defaultView={Views.DAY}
                                                resources={eventsDatalist}
                                                events={events}
                                                popup
                                                onSelectEvent={handleEventClick}
                                                onNavigate={handleNavigate}
                                                eventPropGetter={(event, start, end, isSelected) => {
                                                    let style = {
                                                        backgroundColor: event.bgColor,
                                                        borderRadius: '5px',
                                                        opacity: 0.8,
                                                        color: 'white',
                                                        border: 'none',
                                                        display: 'block'
                                                    };
                                                    return {
                                                        style: style
                                                    };
                                                }}
                                                min={new Date().setHours(3, 0, 0)} 
                                                max={new Date().setHours(17, 0, 0)} 
                                            />
                                            
                                        }
                                    </div>
                                </Fragment>
                            </Row>
                            <div>
                                <Offcanvas className="w-50" show={showDataCalendar} onHide={handleCloseCalendardata} placement="end" >
                                    <Offcanvas.Header closeButton>
                                        <Offcanvas.Title>
                                            Booking preview</Offcanvas.Title>
                                    </Offcanvas.Header>
                                    <Offcanvas.Body>
                                        <Container>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">First Name</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.firstName}</p>
                                                </Col>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">last Name</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.lastName}</p>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Payment method</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.bookingSource}</p>
                                                </Col>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Rate per session</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.ratePerSession}</p>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Start time</Form.Label>
                                                    <p className="fw-medium  fs-5">{moment(`${calendarValue.startTime}`).format('MMMM Do YYYY, h:mm a')}</p>
                                                </Col>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">End time</Form.Label>
                                                    <p className="fw-medium  fs-5">{moment(`${calendarValue.endTime}`).format('MMMM Do YYYY, h:mm a')}</p>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Total price</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.total}</p>
                                                </Col>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Created at</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.createdAt}</p>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Reservation number</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.reservationNumber}</p>
                                                </Col>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Booking status</Form.Label>
                                                    <p className="fw-medium  fs-5">{calendarValue.bookingStatus}</p>
                                                </Col>
                                            </Row>
                                            <Row>
                                                <Col>
                                                    <Form.Label className="fs-5 text-secondary">Facility</Form.Label>
                                                    <p className="fw-medium fs-5">{calendarValue.title}</p>
                                                </Col>
                                            </Row>
                                        </Container>
                                    </Offcanvas.Body>
                                </Offcanvas>
                            </div>
                            <div className="col-12 col-lg-12 col-md-12 col-sm-12">
                                <Offcanvas show={show} onHide={handleClose} className=" w-75 " placement="end"  >
                                    <Offcanvas.Header closeButton className="offcanvas-header">
                                        <Offcanvas.Title ><p className="fw-medium">Booking</p></Offcanvas.Title>
                                    </Offcanvas.Header>
                                    <Offcanvas.Body>
                                        <Container fluid className="p-0">
                                            <Row>
                                                <Col lg={8} md={8} >
                                                    <Row>
                                                        <Col lg={6} md={6} >
                                                            <Form.Label><span className="fw-medium ">Booking type <span className="text-danger">*</span></span></Form.Label>
                                                            <Form.Select value={data.Booking} className="form-control mt-2  " name="Booking" onChange={(e) => handleChange(e)}>
                                                                {Booking.map((Booking) => {
                                                                    return <option value={Booking} >{Booking}</option>
                                                                })
                                                                }
                                                            </Form.Select>
                                                        </Col>
                                                        <Col lg={6} md={6}>
                                                            <Form.Label><span className="fw-medium ">Facility type <span className="text-danger">*</span></span></Form.Label>
                                                            <Form.Select className="form-control mt-2" name="Facility" onChange={handleSelectChange} >
                                                                {userdata.map((title, index) => {
                                                                    return (

                                                                        <option key={index} value={title.sport.id}>{title.title}</option>
                                                                    )
                                                                })}
                                                            </Form.Select>
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col lg={6} md={6}>
                                                            <p className="fw-medium mt-2">Booking occurrence</p>
                                                            <Form.Check
                                                                inline
                                                                label="Single booking"
                                                                name="Bookingtype"
                                                                value="false"
                                                                type="radio"
                                                                id="singleBooking"
                                                                onChange={(e) => handleBookingTypeChange(e)}
                                                            />
                                                            <Form.Check
                                                                inline
                                                                label="Multiple booking"
                                                                name="Bookingtype"
                                                                value="true"
                                                                id="multipleBooking"
                                                                type="radio"
                                                                onChange={(e) => handleBookingTypeChange(e)}
                                                            />
                                                        </Col>
                                                        <Col lg={6} md={6}>
                                                            {showFrequency && (
                                                                <Col>
                                                                    <Form.Label>Frequency</Form.Label>
                                                                    <Form.Select name="frequency" value={data.week} onChange={handleChange}>
                                                                        <option value="Weekly">{weeks}</option>
                                                                    </Form.Select>
                                                                </Col>
                                                            )}
                                                        </Col>
                                                    </Row>
                                                    <Row>
                                                        <Col lg={3} md={3}><Form.Label className="fw-medium mt-3">Start date <span className="text-danger">*</span></Form.Label>
                                                            <Form.Control
                                                                type="date"
                                                                onChange={(e) => handleStartDateChange(e)}
                                                                name="startdate"
                                                                value={timevalue.startdate}
                                                                min="2024-02-08"
                                                            />
                                                        </Col>
                                                        <Col lg={3} md={3}> <Form.Label className="fw-medium mt-3">End date <span className="text-danger">*</span></Form.Label>
                                                            <Form.Control
                                                                type="date"
                                                                name="enddate"
                                                                value={bookingType === "Single booking" ? timevalue.startdate : timeset.enddate}
                                                                disabled={bookingType === "false"}
                                                                onChange={(e) => handleEndDateChange(e)}
                                                            /></Col>
                                                        <Col lg={3} md={3}><Form.Label className="fw-medium mt-3">Start time <span className="text-danger">*</span></Form.Label>
                                                            <Form.Control type="time" onChange={(e) => handleChange(e)} name="starttime" disabled={timevalue === ''}></Form.Control>
                                                        </Col>
                                                        <Col lg={3} md={3}><Form.Label className="fw-medium mt-3"   >End time <span className="text-danger">*</span></Form.Label>
                                                            <Form.Control type="time" onChange={(e) => handleChange(e)} name="endtime" disabled={timevalue === ''}></Form.Control>
                                                        </Col>
                                                    </Row>
                                                    <div>
                                                        {startDate && endDate && (
                                                            <div>
                                                                <p className="fs-5">Select Days </p>
                                                                <div>{renderDaysOfWeek(startDate, endDate, daysCheck, setDaysCheck, (e) => handleCheck(e, daysCheck, setDaysCheck))}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <Col className="mt-4">
                                                            <Button variant="danger" disabled={loading || timevalue === ""} className="mt-3" onClick={(e) => Check(e)}>
                                                                Check availability
                                                                {loading && <Spinner animation="border" style={{ height: "20px", width: "20px", marginLeft: "5px" }} />}
                                                            </Button>
                                                            <p className="text-danger">{error}</p>
                                                        </Col>
                                                        <div>
                                                            {showForm && (

                                                                <p className="mt-2">Available facility</p>
                                                            )
                                                            }
                                                        </div>
                                                        {showForm && (

                                                            <div>
                                                                {facilitiesListData.map((facility, index) => (
                                                                    <Badge key={index} bg="success" className=" me-2 mt-2"><p className="py-1 fs-6 mb-0">{facility.name}</p></Badge>
                                                                ))}

                                                            </div>
                                                        )
                                                        }
                                                    </div>
                                                    <div>
                                                        {/* {showForm && ( */}
                                                        <div>
                                                            <p className="fw-medium mt-3 fs-5">Player details </p>
                                                            <Formik
                                                                validationSchema={schema}
                                                                onSubmit={handleFormikSubmit}
                                                                initialValues={{
                                                                    FirstName: '',
                                                                    LastName: '',
                                                                    Mobile: '',
                                                                    EmailAddress: '',
                                                                    facility: '',
                                                                    pricingRule: '',
                                                                    CostPricing: "",
                                                                    facilityId: "",
                                                                    pricingRuleId: "",
                                                                }
                                                                }
                                                            >
                                                                {({ handleSubmit, handleChange, values, touched, errors, setFieldValue }) => (
                                                                    < Form noValidate onSubmit={handleSubmit}>
                                                                        <Row>
                                                                            <Col lg={6}>
                                                                                <Form.Label>First name <span className="text-danger">*</span></Form.Label>
                                                                                <Form.Control
                                                                                    type="text"
                                                                                    onChange={handleChange}
                                                                                    name="FirstName"
                                                                                    value={values.FirstName}
                                                                                    isInvalid={!!errors.FirstName && touched.FirstName}
                                                                                    disabled={!isEditable}
                                                                                />
                                                                                <formik.ErrorMessage name="FirstName" component="div" className="text-danger" />

                                                                            </Col>
                                                                            <Col lg={6}>
                                                                                <Form.Label>Last name <span className="text-danger">*</span></Form.Label>
                                                                                <Form.Control
                                                                                    type="text"
                                                                                    onChange={handleChange}
                                                                                    name="LastName"
                                                                                    value={values.LastName}
                                                                                    isInvalid={!!errors.LastName && touched.LastName}
                                                                                    disabled={!isEditable}
                                                                                />

                                                                                <formik.ErrorMessage name="LastName" component="div" className="text-danger" />

                                                                            </Col>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col lg={6}>
                                                                                <Form.Label>Mobile no <span className="text-danger">*</span> </Form.Label>
                                                                                <Form.Control
                                                                                    type="text"
                                                                                    onChange={handleChange}
                                                                                    name="Mobile"
                                                                                    value={values.Mobile}
                                                                                    isInvalid={!!errors.Mobile && touched.Mobile}
                                                                                    disabled={!isEditable}
                                                                                />

                                                                                <formik.ErrorMessage name="Mobile" component="div" className="text-danger" />
                                                                            </Col>
                                                                            <Col lg={6}>
                                                                                <Form.Label>Email address <span className="text-danger">*</span></Form.Label>
                                                                                <Form.Control
                                                                                    type="email"
                                                                                    onChange={handleChange}
                                                                                    name="EmailAddress"
                                                                                    value={values.EmailAddress}
                                                                                    isInvalid={!!errors.EmailAddress && touched.EmailAddress}
                                                                                    disabled={!isEditable}
                                                                                />
                                                                                <formik.ErrorMessage name="EmailAddress" component="div" className="text-danger" />
                                                                            </Col>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col>
                                                                                <Form.Label>Facility <span className="text-danger">*</span></Form.Label>
                                                                                <div className="border pricingruleshight overflow-y-scroll p-2">
                                                                                    {facilitiesListData.map((facility, index) => (
                                                                                        <div key={index} className="form-check mt-2">
                                                                                            <input
                                                                                                className="form-check-input"
                                                                                                type="radio"
                                                                                                name="facility"
                                                                                                id={`facility${index}`}
                                                                                                value={facility.name}
                                                                                                onClick={() => { pricingrule(facility.id) }}
                                                                                                onChange={() => { handleChange({ target: { name: 'facility', value: facility?.name } }); setFieldValue('facilityId', facility?.id) }}
                                                                                                checked={values.facility === facility.name}
                                                                                                isInvalid={!!errors.facility && touched.facility}
                                                                                                disabled={!isEditable}
                                                                                            />
                                                                                            <Form.Label className="form-check-label" htmlFor={`facility${index}`} isInvalid={!!errors.facility && touched.facility} >
                                                                                                {/* <input type="radio">{facility.name}</input>  */}
                                                                                                {facility.name}
                                                                                            </Form.Label>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                                <formik.ErrorMessage name="facility" component="div" className="text-danger" />
                                                                            </Col>
                                                                            <Col>
                                                                                <Form.Label>Pricing rule <span className="text-danger">*</span></Form.Label>
                                                                                <div className="border pricingruleshight overflow-y-scroll p-2">
                                                                                    {loadingPricingRule && <Spinner animation="border" variant="danger" className="fs-4" />}
                                                                                    {pricingRules.map((rule, index) => (
                                                                                        <div key={index}>
                                                                                            <input
                                                                                                type="radio"
                                                                                                name="pricingRule"
                                                                                                value={rule.pricingRule.ruleName}
                                                                                                onChange={(e) => { handleChangeRule(e, rule); setFieldValue("pricingRuleId", rule.pricingRule.id) }}
                                                                                                checked={values.pricingRule === rule.pricingRule.ruleName}
                                                                                                onClick={handleChange}
                                                                                                isInvalid={!!errors.pricingRule && touched.pricingRule}
                                                                                                disabled={!isEditable}
                                                                                            />
                                                                                            <label>
                                                                                                {rule.pricingRule.ruleName}
                                                                                            </label>

                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                                <formik.ErrorMessage name="pricingRule" component="div" className="text-danger" />
                                                                            </Col>
                                                                        </Row>
                                                                        <div className="mt-3 d-flex justify-content-between mb-2">
                                                                            <Button variant="danger" onClick={handleShowPlayer}>Add Player</Button>
                                                                            <Button variant={buttonText === "Edit" ? "warning" : "success"} type="submit" >{buttonText}</Button>
                                                                        </div>
                                                                    </Form>
                                                                )}
                                                            </Formik>
                                                        </div>
                                                        {/* )} */}
                                                    </div>
                                                    <div>
                                                        {/* {addPlayers && */}
                                                        <>
                                                            {/* <div className="mt-5">
                                                                <Button variant="danger" onClick={handleShowPlayer}>Add Player</Button>
                                                            </div> */}
                                                        </>
                                                        {/* } */}
                                                    </div>
                                                    <div>
                                                        {tableValuesShow &&
                                                            <PlayerTable handleShowPlayer={handleShowPlayer} playerDataList={playerDataList} playerDatas={playerDatas} setPlayerDatas={setPlayerDatas} setPlayerEditData={setPlayerEditData} playerEditData={playerEditData} edit={edit} setEdit={setEdit} array={array} setArray={setArray} />
                                                        }
                                                    </div>

                                                    <Col >
                                                        <Form.Label className="fw-medium fs-5 mt-3">Notes</Form.Label>
                                                        <FloatingLabel controlId="floatingTextarea2" label="Leave a comment here" className="mt-3">
                                                            <Form.Control
                                                                placeholder="Leave a comment here"
                                                                style={{ height: '100px' }}
                                                                name="Notes"
                                                                onChange={handleChange}
                                                            />
                                                        </FloatingLabel>
                                                    </Col>
                                                </Col>
                                                <Col className="border border-2">
                                                    <span className="fs-5">Booking type</span>
                                                    <p className="fw-medium mt-3 " >{data.Booking=== "Player" ? "Player Booking" :data.Booking}</p>
                                                    <hr></hr>
                                                    <div>
                                                        <p >Start date and time</p>
                                                        <p className="fw-medium">{formattedStartDate} </p>
                                                        <p >End date and time</p>
                                                        <p className="fw-medium" >{formattedEndDate}</p>
                                                        <hr></hr>
                                                    </div>
                                                    <div>
                                                        <p className="fs-5">Facility type</p>
                                                        <p className="fw-medium ">{selectedFacility}</p>
                                                        <hr></hr>
                                                    </div>
                                                    <div >
                                                        <div>
                                                            {tableShow &&
                                                                <ReservationTable playerAllData={playerAllData} costPricingValues={costPricingValues} playerDatas={playerDatas} />
                                                            }
                                                        </div>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Container>
                                    </Offcanvas.Body>
                                    <div className=" p-3 text-end " style={{ backgroundColor: "RGB(237,238,240)" }}><Button variant="danger " disabled={timeset === ""} onClick={handleShowPreview}>Proceed to book</Button></div>
                                </Offcanvas>
                                <Offcanvas show={playerShow} onHide={handleClosePlayer} placement="end">
                                    <Offcanvas.Header closeButton>
                                        <Offcanvas.Title>{edit.check ? "Edit" : "Add"} player</Offcanvas.Title>
                                    </Offcanvas.Header>
                                    <Offcanvas.Body>
                                        <div>
                                            <Formik
                                                validationSchema={schema1}
                                                onSubmit={handleSubmitPlayerList}
                                                initialValues={{
                                                    FirstName: edit.check === true ? playerDatas[edit.index].FirstName : isNameDisclosureChecked ? "name not disclosed " : "",
                                                    LastName: edit.check === true ? playerDatas[edit.index].LastName : isNameDisclosureChecked ? "name not disclosed " : "",
                                                    facility: playerDatas.facility,
                                                    pricingRule: playerDatas.pricingRule,
                                                    cost: playerDatas.cost,
                                                    sameAsPrimary: playerDataList.sameAsPrimary,
                                                    pricingRuleId:"",
                                                }}
                                                enableReinitialize={true}
                                            >
                                                {({ handleSubmit, handleChange, values, touched, errors, setFieldValue }) => (
                                                    <Form noValidate onSubmit={handleSubmit}>
                                                        <Form.Check label={"Name not disclosed"}
                                                            onChange={handleNameDisclosure}
                                                            cdisabledhecked={playerDatas.isNameDisclosureChecked}
                                                        />
                                                        <Row>
                                                            <Col lg={6}>
                                                                <Form.Label className="mt-3">First name </Form.Label>
                                                                <Form.Control
                                                                    type="text"
                                                                    onChange={handleChange}
                                                                    name="FirstName"
                                                                    value={isNameDisclosureChecked ? "Name not disclosed" : values.FirstName}
                                                                    isInvalid={!!errors.FirstName && touched.FirstName}
                                                                    disabled={isNameDisclosureChecked}
                                                                />
                                                                <Form.Control.Feedback type="invalid">
                                                                    {errors.FirstName}
                                                                </Form.Control.Feedback>
                                                            </Col>
                                                            <Col lg={6}>
                                                                <Form.Label className="mt-3">Last name</Form.Label>
                                                                <Form.Control
                                                                    type="text"
                                                                    onChange={handleChange}
                                                                    name="LastName"
                                                                    value={isNameDisclosureChecked ? "Name not disclosed" : values.LastName}
                                                                    isValid={!!errors.LastName && touched.LastName}
                                                                    disabled={isNameDisclosureChecked}
                                                                />
                                                                <Form.Control.Feedback type="invalid">
                                                                    {errors.LastName}
                                                                </Form.Control.Feedback>
                                                            </Col>
                                                        </Row>
                                                        <Form.Check
                                                            inline label="Same as Primary" name="sameAsPrimary" type={"checkbox"} className="mt-2" value={!edit.check ? values.sameAsPrimary : playerDatas[edit.index].sameAsPrimary}
                                                            onChange={(e) => {
                                                                setFieldValue("sameAsPrimary", e.target.checked)
                                                                setFieldValue("facility", playerAllData.facility)
                                                                setFieldValue("pricingRule", playerAllData.pricingRule)
                                                                setFieldValue("cost", playerAllData.CostPricing);
                                                                setFieldValue('pricingRuleId',playerAllData.pricingRuleId)
                                                            }}
                                                        />
                                                        <Row>
                                                            <Col>
                                                                <Form.Label>Facility <span className="text-danger">*</span></Form.Label>
                                                                <div className="border pricingruleshight overflow-y-scroll p-2">
                                                                    {facilitiesListData.map((facility, index) => (
                                                                        <div key={index} className="form-check mt-2">
                                                                            <input
                                                                                className="form-check-input"
                                                                                type="radio"
                                                                                name="facility"
                                                                                id={`facility${index}`}
                                                                                value={facility.name}
                                                                                onClick={() => pricingrule(facility.id)}
                                                                                onChange={() => { handleChange({ target: { name: 'facility', value: facility?.name } }); setFieldValue('facilityId', facility?.id) }}
                                                                                checked={values.facility === facility.name}
                                                                                isInvalid={!!errors.facility && touched.facility}

                                                                            />
                                                                            <label className="form-check-label" htmlFor={`facility${index}`}>
                                                                                {facility.name}
                                                                            </label>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                <formik.ErrorMessage name="facility" component="div" className="text-danger" />
                                                            </Col>
                                                            <Col>
                                                                <Form.Label>Pricing rule <span className="text-danger">*</span></Form.Label>
                                                                <div className="border pricingruleshight overflow-y-scroll p-2">
                                                                    {pricingRules.map((rule, index) => (
                                                                        <div key={index}>
                                                                            <input
                                                                                type="radio"
                                                                                name="pricingRule"
                                                                                value={rule.pricingRule.ruleName}
                                                                                onChange={(e) => { handleChangeRule(e, rule); setFieldValue("pricingRuleId", rule.pricingRule.id); setFieldValue("cost", rule.pricingRule.cost) }}
                                                                                checked={values.pricingRule === rule.pricingRule.ruleName}
                                                                                onClick={handleChange}
                                                                                isInvalid={!!errors.pricingRule && touched.pricingRule}
                                                                            />
                                                                            <label>

                                                                                {rule.pricingRule.ruleName}
                                                                            </label>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                                <formik.ErrorMessage name="pricingRule" component="div" className="text-danger" />
                                                            </Col>
                                                            <div>
                                                                {playerSuccessfully &&
                                                                    <Alert variant="success" className="d-none d-lg-block">
                                                                        {`Player ${edit.check ? "Update" : "Add"} Successfully.`}
                                                                    </Alert>
                                                                }
                                                            </div>
                                                            <div >
                                                                <Button variant={edit.check ? "warning" : "success"} type="submit" className="w-100 mt-2 mb-2" >{edit.check ? "Update" : "Add"}</Button>
                                                            </div>
                                                            <div>
                                                                <Button variant="danger" type="button" className="w-100" onClick={handleClosePlayer}>Close</Button>
                                                            </div>
                                                        </Row>
                                                    </Form>
                                                )}
                                            </Formik>
                                        </div>
                                    </Offcanvas.Body>
                                </Offcanvas>
                                <div >
                                    <Offcanvas style={{ width: "90%" }} show={bookingPreview} onHide={handleClosePreview} placement="end">
                                        <Offcanvas.Header className="offcanvas-header">
                                            <Offcanvas.Title>Booking Preview</Offcanvas.Title>
                                        </Offcanvas.Header>
                                        <Offcanvas.Body>
                                            <Container >
                                                <Row>
                                                    <Col xs={12}>
                                                        <div className="border rounded-2 p-3">
                                                            <Row>
                                                                <div className="text-center">
                                                                    {/* {selectedFacility && userdata && Array.isArray(userdata) && (
                                                                        <img
                                                                            src={
                                                                                userdata.find((data) => data.sport.name === selectedFacility)?.url
                                                                            }
                                                                            alt={`Facility`}
                                                                        />
                                                                    )} */}
                                                                </div>
                                                                <p className="fw-bold text-center mt-2">{selectedFacility}</p>
                                                                <hr></hr>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">Booking Type</Form.Label>
                                                                    <p className="fw-bold fs-5" >{data.Booking=== "Player" ? "Player Booking" :data.Booking}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">facliity Type</Form.Label>
                                                                    <p className="fw-bold fs-5">{selectedFacility}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">Booking Occurrence</Form.Label>
                                                                    <p className="fw-bold fs-5">{bookingType === "false" ? "Single booking" : "Multiple Booking"}</p>
                                                                </Col>

                                                            </Row>
                                                            <Row>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">Start date and time</Form.Label>
                                                                    <p className="fw-bold fs-5">{formattedStartDate}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">End date and time</Form.Label>
                                                                    <p className="fw-bold fs-5">{formattedEndDate}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label className="fs-5 text-secondary mt-2">Notes</Form.Label>
                                                                    <p className="fw-bold fs-5">{data.Notes}</p>
                                                                </Col>
                                                            </Row>
                                                            <hr></hr>
                                                            <div>
                                                                <ReservationTable playerAllData={playerAllData} costPricingValues={costPricingValues} playerDatas={playerDatas} playerEditData={playerEditData} />
                                                            </div>
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </Container>
                                        </Offcanvas.Body>
                                        <div className="text-end mx-2 p-3">
                                            <Button variant="dark" className="me-2 px-3 py-2" onClick={handleClosePreview}>Back</Button>
                                            <Button variant="danger" className="px-3 py-2" onClick={handleBookingShow} ><span className="me-2">Confirm Booking</span> {SpinnerShow && <Spinner animation="border" role="status" style={{ width: "19px", height: "19px" }} ></Spinner>}</Button>
                                        </div>
                                    </Offcanvas>
                                    <Offcanvas style={{ width: "90%" }} show={Bookingshow} onHide={handleBookingShow} placement="end">
                                        <Offcanvas.Header >
                                            <Offcanvas.Title>Reservation Preview</Offcanvas.Title>
                                        </Offcanvas.Header>
                                        <Offcanvas.Body>
                                            <Container>
                                                <Row>
                                                    <Col xs={8}>
                                                        <div className="text-center">
                                                            <div>
                                                                {/* {selectedFacility && (
                                                                <img
                                                                    src={userdata.find((data) => data.sport.id === parseInt(selectedFacility)).url}
                                                                    alt={`Facility ${selectedFacility}`}
                                                                />
                                                            )} */}
                                                            </div>
                                                           
                                                            <p>{facilitylist}</p>
                                                        </div>
                                                        <div className="border p-3">
                                                            <Row>
                                                                <Col>
                                                                    <Form.Label>Booking Type</Form.Label>
                                                                    <p className="fw-bold fs-5" >{data.Booking=== "Player" ? "Player Booking" :data.Booking}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label>facliity Type</Form.Label>
                                                                    <p className="fw-bold fs-5">{selectedFacility}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label>Booking Occurance</Form.Label>
                                                                    <p className="fw-bold fs-5">Single Booking</p>
                                                                </Col>
                                                            </Row>
                                                            <Row>
                                                                <Col>
                                                                    <Form.Label>Start date and time</Form.Label>
                                                                    <p className="fw-bold fs-5">{formattedStartDate}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label>End date and time</Form.Label>
                                                                    <p className="fw-bold fs-5">{formattedEndDate}</p>
                                                                </Col>
                                                                <Col>
                                                                    <Form.Label>Notes</Form.Label>
                                                                    <p className="fw-bold fs-5">{data.Notes}</p>
                                                                </Col>
                                                            </Row>
                                                            <div>
                                                                <ReservationTable playerAllData={playerAllData} costPricingValues={costPricingValues} playerDatas={playerDatas} />
                                                            </div>
                                                        </div>
                                                        <div>

                                                        </div>
                                                    </Col>
                                                    <Col xs={4}>
                                                        <p className="fs-2 text-center">Mode of Payment</p>
                                                        <div className="border p-3">
                                                            <div className="border d-flex align-items-center justify-content-between p-2 mb-4">
                                                                <div className="  d-flex align-items-center ">
                                                                    <Icon icon="mingcute:bank-card-line" className=" fs-1" />
                                                                    <span className=" px-3 fs-4">Card payment</span>
                                                                </div>
                                                                <div className="text-end">
                                                                    <Form.Check inline type="radio" name="pay" aria-label="radio 1" className="ms-5 mb-4" />
                                                                </div>
                                                            </div>
                                                            <div className="border d-flex align-items-center justify-content-between p-2 mb-4">
                                                                <div className="  d-flex align-items-center ">
                                                                    <Icon icon="ic:outline-watch-later" className=" fs-1" />
                                                                    <span className=" px-3 fs-4">Play later</span>
                                                                </div>
                                                                <div className="text-end">
                                                                    <Form.Check inline type="radio" name="pay" aria-label="radio 1" className="ms-5" />
                                                                </div>
                                                            </div>
                                                            <div className="border d-flex align-items-center justify-content-between p-2">
                                                                <div className="  d-flex align-items-center ">
                                                                    <Icon icon="mingcute:bank-card-line" className=" fs-1" />
                                                                    <span className=" px-3 fs-4">No payment</span>
                                                                </div>
                                                                <div className="text-end">
                                                                    <Form.Check inline type="radio" name="pay" aria-label="radio 1" className="ms-5" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="text-center p-3">
                                                            <Button variant="danger" className="p-3" onClick={handleproccedtoBook}>Book Now</Button>
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </Container>
                                        </Offcanvas.Body>
                                        <div className="text-end p-3">
                                            <Button variant="dark" className="px-3 py-2 me-4" onClick={handleBookingClose}>Back</Button>
                                        </div>
                                    </Offcanvas>
                                </div>
                            </div>
                        </div>
                    </div>
                </Col >
            </Row >
        </Container >
    )
}
export default Reservation;

