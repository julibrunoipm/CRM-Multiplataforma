#include "crm/domain/Opportunity.hpp"

#include <cassert>
#include <stdexcept>

using namespace std;

int main()
{
    crm::Opportunity opportunity(
        "sale-1",
        "client-1",
        "seller-1",
        "Venta de equipos",
        150000.0);

    assert(opportunity.status() == crm::SaleStatus::Contact);
    assert(opportunity.amount() == 150000.0);
    assert(!crm::isClosed(opportunity.status()));

    opportunity.changeStatus(crm::SaleStatus::Negotiation);
    assert(opportunity.status() == crm::SaleStatus::Negotiation);
    assert(crm::saleStatusToString(opportunity.status()) == "negociacion");

    bool backwardTransitionRejected = false;
    try {
        opportunity.changeStatus(crm::SaleStatus::Contact);
    } catch (const logic_error&) {
        backwardTransitionRejected = true;
    }
    assert(backwardTransitionRejected);

    opportunity.changeStatus(crm::SaleStatus::Won);
    assert(crm::isClosed(opportunity.status()));

    bool closedTransitionRejected = false;
    try {
        opportunity.changeStatus(crm::SaleStatus::Lost);
    } catch (const logic_error&) {
        closedTransitionRejected = true;
    }
    assert(closedTransitionRejected);

    bool negativeAmountRejected = false;
    try {
        crm::Opportunity invalid("sale-2", "client-1", "seller-1", "Venta", -1.0);
    } catch (const invalid_argument&) {
        negativeAmountRejected = true;
    }
    assert(negativeAmountRejected);
    assert(crm::saleStatusFromString("ganada") == crm::SaleStatus::Won);

    return 0;
}
