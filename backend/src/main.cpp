#include "crm/console/ConsoleApp.hpp"

#include <iostream>

using namespace std;

int main()
{
    crm::ConsoleApp application(cin, cout);
    return application.run();
}
